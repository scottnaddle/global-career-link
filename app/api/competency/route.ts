import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'
import { competencyExtractor } from '@/app/lib/ai'

export const dynamic = 'force-dynamic'

// 최근 역량 분석 결과 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '5')

    const { data: analyses, error } = await (supabase as any)
      .from('competency_analyses')
      .select('*')
      .eq('user_id', user.id)
      .order('analyzed_at', { ascending: false })
      .limit(limit)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: analyses || [] })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// AI 역량 분석 실행 및 결과 저장
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const { analysis_type } = body

    if (analysis_type && !['auto_extract', 'manual_review', 'periodic'].includes(analysis_type)) {
      return NextResponse.json({ error: '유효하지 않은 분석 유형입니다.' }, { status: 400 })
    }

    // 사용자 경력, 자격증, 교육 데이터 조회
    const [careersResult, certificationsResult, educationsResult] = await Promise.all([
      supabase.from('careers').select('*').eq('user_id', user.id),
      (supabase as any).from('certifications').select('*').eq('user_id', user.id),
      (supabase as any).from('educations').select('*').eq('user_id', user.id)
    ])

    const careers = careersResult.data || []
    const certifications = certificationsResult.data || []
    const educations = educationsResult.data || []

    // AI 역량 키워드 추출 서비스를 사용한 분석
    const careerText = buildCareerText(careers)
    const extractionResult = competencyExtractor.analyzeCompetency(careerText)

    const analysisResult = buildAnalysisResult(
      extractionResult,
      careers,
      certifications,
      educations
    )

    // 분석 결과 저장
    const { data: analysis, error } = await (supabase as any)
      .from('competency_analyses')
      .insert({
        user_id: user.id,
        analysis_type: analysis_type || 'auto_extract',
        regional_expertise: analysisResult.regional_expertise,
        industry_expertise: analysisResult.industry_expertise,
        functional_skills: analysisResult.functional_skills,
        soft_skills: analysisResult.soft_skills,
        recommended_career_paths: analysisResult.recommended_career_paths,
        skill_gaps: analysisResult.skill_gaps,
        recommended_certifications: analysisResult.recommended_certifications,
        recommended_educations: analysisResult.recommended_educations,
        overall_score: analysisResult.overall_score,
        analysis_summary: analysisResult.analysis_summary
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      data: analysis,
      message: '역량 분석이 성공적으로 완료되었습니다.'
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

/** 경력 데이터를 AI 분석용 텍스트로 변환 */
function buildCareerText(careers: any[]): string {
  return careers
    .map((c) => {
      const countries = Array.isArray(c.target_countries)
        ? c.target_countries.join(', ')
        : typeof c.target_countries === 'string'
          ? c.target_countries
          : ''
      const sectors = Array.isArray(c.industry_sectors)
        ? c.industry_sectors.join(', ')
        : typeof c.industry_sectors === 'string'
          ? c.industry_sectors
          : ''
      const comps = Array.isArray(c.competencies)
        ? c.competencies.join(', ')
        : typeof c.competencies === 'string'
          ? c.competencies
          : ''
      const desc = c.description || ''
      return `${c.company_name || ''} ${c.position || ''} - ${desc} (국가: ${countries}, 산업: ${sectors}, 역량: ${comps})`
    })
    .join('\n')
}

/** AI 추출 결과 + 사용자 데이터 기반 분석 결과 구성 */
function buildAnalysisResult(
  extraction: import('@/app/lib/ai/types').CompetencyExtractionResult,
  careers: any[],
  certifications: any[],
  educations: any[]
) {
  // 지역별 전문성 매핑
  const regionalExpertise = extraction.regional.map((r) => ({
    region: r.region,
    level: r.confidence > 0.7 ? 'expert' : r.confidence > 0.4 ? 'intermediate' : 'beginner',
    keywords: r.keywords
  }))

  // 산업별 전문성 매핑
  const industryExpertise = extraction.industrial.map((i) => ({
    industry: i.industry,
    level: i.confidence > 0.7 ? 'advanced' : 'intermediate',
    keywords: i.keywords
  }))

  // 직무 역량 매핑
  const functionalSkills = extraction.functional.map((f) => ({
    skill: f.skill,
    level: f.confidence > 0.6 ? 'advanced' : 'intermediate',
    keywords: f.keywords
  }))

  // 소프트 스킬 매핑
  const softSkills = extraction.softSkills.map((s) => ({
    skill: s.skill,
    level: s.confidence > 0.6 ? 'advanced' : 'intermediate',
    label: s.skill
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
  }))

  // 기본 소프트 스킬 (추출 결과가 없을 경우 기본값)
  if (softSkills.length === 0) {
    softSkills.push(
      { skill: 'cross_cultural_communication', level: 'advanced', label: '크로스컬처 커뮤니케이션' },
      { skill: 'global_negotiation', level: 'intermediate', label: '글로벌 협상' },
      { skill: 'international_contract', level: 'intermediate', label: '국제 계약' }
    )
  }

  // 추천 경력 경로
  const recommendedPaths = [
    {
      title: '해외사업 전문가 (Global Business Manager)',
      description: '종합적인 해외사업 기획 및 실행 리더',
      relevance: careers.length > 3 ? 95 : 75
    },
    {
      title: '지역 전문가 (Regional Specialist)',
      description: '특정 지역 시장 전문가로 성장',
      relevance: regionalExpertise.length > 0 ? 85 : 60
    }
  ]

  // 역량 갭 분석
  const skillGaps: any[] = []
  if (!certifications.some((c: any) => c.category === 'project_management')) {
    skillGaps.push({
      area: '프로젝트 관리',
      currentLevel: 'beginner',
      targetLevel: 'intermediate',
      description: 'PMP 또는 PRINCE2 자격증 취득 권장'
    })
  }
  if (!certifications.some((c: any) => c.category === 'trade_practice')) {
    skillGaps.push({
      area: '무역 실무',
      currentLevel: 'beginner',
      targetLevel: 'intermediate',
      description: '국제무역사 또는 무역영어 자격증 취득 권장'
    })
  }

  // 추천 자격증
  const recommendedCerts = [
    { name: 'PMP (Project Management Professional)', reason: '국제 프로젝트 관리 역량 입증', urgency: 'high' },
    { name: '국제무역사 1급', reason: '무역 실무 전문성 입증', urgency: 'medium' },
    { name: 'CITP (Certified International Trade Professional)', reason: '국제 비즈니스 전문성 입증', urgency: 'medium' }
  ]

  // 추천 교육
  const recommendedEdus = [
    { program: 'KOTRA 해외진출 전략 과정', provider: 'KOTRA 아카데미', reason: '해외 시장 진출 전략 수립 역량 강화' },
    { program: '무역실무 마스터 과정', provider: '무역아카데미', reason: '실전 무역 프로세스 이해' }
  ]

  // 종합 점수 계산
  const totalScore = Math.min(
    30 + (careers.length * 10) + (certifications.length * 5) + (educations.length * 3),
    100
  )

  const summaryText = extraction.summary || (
    careers.length > 0
      ? `총 ${careers.length}건의 해외사업 경력과 ${certifications.length}개의 자격증, ${educations.length}개의 교육 이수를 기반으로 분석한 결과, 전반적인 해외사업 역량 점수는 ${totalScore}점입니다. ${skillGaps.length > 0 ? `${skillGaps.length}개의 역량 갭이 식별되었으며, 이를 보완하기 위한 교육 및 자격증 취득을 추천합니다.` : '전반적으로 고른 역량을 보유하고 있습니다.'}`
      : '등록된 경력 정보가 부족하여 정확한 분석이 어렵습니다. 경력, 자격증, 교육 이수 내역을 먼저 등록해주세요.'
  )

  return {
    regional_expertise: regionalExpertise,
    industry_expertise: industryExpertise,
    functional_skills: functionalSkills,
    soft_skills: softSkills,
    recommended_career_paths: recommendedPaths,
    skill_gaps: skillGaps,
    recommended_certifications: recommendedCerts,
    recommended_educations: recommendedEdus,
    overall_score: totalScore,
    analysis_summary: summaryText
  }
}
