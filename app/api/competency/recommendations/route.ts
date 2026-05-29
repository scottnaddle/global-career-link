import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'
import { careerRecommender } from '@/app/lib/ai'

export const dynamic = 'force-dynamic'

// 경력 개발 추천 조회 (AI 역량 갭 분석 기반)
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const targetRole = searchParams.get('targetRole') || undefined

    // 가장 최근 역량 분석 결과 조회
    const { data: latestAnalysis, error: analysisError } = await (supabase as any)
      .from('competency_analyses')
      .select('*')
      .eq('user_id', user.id)
      .order('analyzed_at', { ascending: false })
      .limit(1)
      .single()

    if (analysisError && analysisError.code !== 'PGRST116') {
      return NextResponse.json({ error: analysisError.message }, { status: 500 })
    }

    // 최근 분석 결과가 없으면 기본 추천 + AI 추천기 활용
    if (!latestAnalysis) {
      // 사용자 경력 데이터 조회
      const { data: careers } = await supabase
        .from('careers')
        .select('*')
        .eq('user_id', user.id)

      const careerText = buildCareerText(careers || [])

      if (careerText.trim()) {
        // AI 경력 추천기 사용
        const { competencyExtractor } = await import('@/app/lib/ai')
        const extractionResult = competencyExtractor.analyzeCompetency(careerText)
        const recommendation = careerRecommender.recommendCareerPath(extractionResult, targetRole)

        return NextResponse.json({
          data: {
            has_analysis: false,
            message: '아직 역량 분석이 실행되지 않았습니다. 먼저 역량 분석을 실행해주세요.',
            ai_recommendation: recommendation,
            recommended_certifications: recommendation.recommendedCertifications.map((c) => ({
              name: c.name,
              category: c.organization,
              reason: c.reason,
              priority: c.priority <= 2 ? 'high' : c.priority <= 3 ? 'medium' : 'low'
            })),
            recommended_educations: recommendation.recommendedEducations.map((e) => ({
              program: e.name,
              provider: e.provider,
              reason: e.reason,
              priority: e.priority <= 2 ? 'high' : 'medium'
            })),
            career_paths: [
              {
                title: '해외사업 기획자',
                description: '글로벌 시장 분석 및 진출 전략 수립',
                required_skills: ['시장 분석', '전략 기획', '네트워킹']
              },
              {
                title: '해외 영업 전문가',
                description: '해외 바이어 발굴 및 계약 체결',
                required_skills: ['영업', '협상', '크로스컬처 커뮤니케이션']
              }
            ]
          }
        })
      }

      // 경력 데이터도 없으면 기본 응답
      const defaultRecommendations = {
        has_analysis: false,
        message: '아직 역량 분석이 실행되지 않았습니다. 먼저 경력 정보를 등록하고 역량 분석을 실행해주세요.',
        recommended_certifications: [
          { name: '국제무역사 1급', category: 'trade_practice', reason: '해외사업 전문가 기본 자격증', priority: 'high' },
          { name: 'PMP (Project Management Professional)', category: 'project_management', reason: '국제 프로젝트 관리 역량 강화', priority: 'high' }
        ],
        recommended_educations: [
          { program: 'KOTRA 해외진출 전략 과정', provider: 'KOTRA 아카데미', reason: '해외 시장 진출 전략 수립', priority: 'high' },
          { program: 'FTA 실무 활용 과정', provider: '무역아카데미', reason: 'FTA 활용 역량 강화', priority: 'medium' }
        ],
        career_paths: [
          { title: '해외사업 기획자', description: '글로벌 시장 분석 및 진출 전략 수립', required_skills: ['시장 분석', '전략 기획', '네트워킹'] },
          { title: '해외 영업 전문가', description: '해외 바이어 발굴 및 계약 체결', required_skills: ['영업', '협상', '크로스컬처 커뮤니케이션'] }
        ]
      }

      return NextResponse.json({ data: defaultRecommendations })
    }

    // 분석 결과 기반 AI 추천 구성
    const extractionResult = buildExtractionFromAnalysis(latestAnalysis)
    const recommendation = careerRecommender.recommendCareerPath(extractionResult, targetRole)

    const recommendations = {
      has_analysis: true,
      analyzed_at: latestAnalysis.analyzed_at,
      overall_score: latestAnalysis.overall_score,
      summary: latestAnalysis.analysis_summary,
      ai_recommendation: recommendation,

      // 역량 갭 기반 추천
      skill_gaps: latestAnalysis.skill_gaps || [],
      recommended_certifications: latestAnalysis.recommended_certifications || [],
      recommended_educations: latestAnalysis.recommended_educations || [],

      // 경력 경로 추천
      career_paths: latestAnalysis.recommended_career_paths || [],

      // 다음 단계 액션 아이템
      next_steps: buildNextSteps(latestAnalysis, recommendation)
    }

    return NextResponse.json({ data: recommendations })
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

/** 저장된 분석 결과에서 CompetencyExtractionResult 재구성 */
function buildExtractionFromAnalysis(analysis: any): import('@/app/lib/ai/types').CompetencyExtractionResult {
  const regional = (analysis.regional_expertise || []).map((r: any) => ({
    region: r.region,
    keywords: r.keywords || [],
    confidence: r.level === 'expert' ? 0.8 : r.level === 'intermediate' ? 0.5 : 0.3
  }))

  const industrial = (analysis.industry_expertise || []).map((i: any) => ({
    industry: i.industry,
    keywords: i.keywords || [],
    confidence: i.level === 'advanced' ? 0.8 : 0.5
  }))

  const functional = (analysis.functional_skills || []).map((f: any) => ({
    skill: f.skill,
    keywords: f.keywords || [],
    confidence: f.level === 'advanced' ? 0.8 : 0.5
  }))

  const softSkills = (analysis.soft_skills || []).map((s: any) => ({
    skill: s.skill,
    confidence: s.level === 'advanced' ? 0.8 : 0.5
  }))

  return {
    regional,
    industrial,
    functional,
    softSkills,
    rawKeywords: [],
    summary: analysis.analysis_summary || ''
  }
}

// 다음 단계 액션 아이템 생성
function buildNextSteps(analysis: any, recommendation: import('@/app/lib/ai/types').CareerRecommendation): any[] {
  const steps: any[] = []

  if (analysis.overall_score < 50) {
    steps.push({
      action: '경력 데이터 보강',
      description: '더 정확한 분석을 위해 추가 경력 및 자격증 정보를 등록해주세요.',
      priority: 'high'
    })
  }

  if (analysis.skill_gaps && analysis.skill_gaps.length > 0) {
    steps.push({
      action: '역량 갭 해소',
      description: `${analysis.skill_gaps.length}개의 역량 갭이 식별되었습니다. 추천 자격증 및 교육 과정을 확인하세요.`,
      priority: 'high'
    })
  }

  if (analysis.overall_score >= 70) {
    steps.push({
      action: '멘토링 참여',
      description: '높은 역량 점수를 바탕으로 후배 전문가 멘토링에 참여해보세요.',
      priority: 'medium'
    })
  }

  steps.push({
    action: '정기 역량 분석',
    description: '역량 개발 현황을 추적하기 위해 정기적인 분석을 권장합니다.',
    priority: 'low'
  })

  return steps
}
