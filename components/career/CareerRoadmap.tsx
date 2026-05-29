'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'

const targetJobs = [
  { id: 'law', title: '해외법인장', desc: '현지 법인 총괄 및 경영', level: '고급' },
  { id: 'pm', title: '글로벌 PM', desc: '해외 프로젝트 총괄 관리', level: '중급' },
  { id: 'trade', title: '무역 전문가', desc: '수출입 무역 및 물류', level: '초급' },
  { id: 'consult', title: '해외사업 컨설턴트', desc: '해외 진출 전략 컨설팅', level: '전문가' },
  { id: 'mkt', title: '글로벌 마케터', desc: '해외 시장 마케팅 전략', level: '중급' },
]

const defaultPath = [
  {
    stage: '단기 (3-6개월)',
    items: [
      { title: 'FTA 활용 실무 교육', type: '교육', provider: '한국무역협회', duration: '4주' },
      { title: '국제 계약서 작성법', type: '교육', provider: '법무법인 글로벌', duration: '6주' },
    ],
  },
  {
    stage: '중기 (6-12개월)',
    items: [
      { title: '해외법인 설립 실무', type: '교육', provider: 'KOTRA', duration: '8주' },
      { title: '국제협상 전문가 자격증', type: '자격증', provider: '한국무역협회', duration: '12주' },
      { title: '중동 시장 진출 경험', type: '경험', provider: '중동 인턴십 프로그램', duration: '6개월' },
    ],
  },
  {
    stage: '장기 (1-3년)',
    items: [
      { title: '해외사업 PMP 자격증', type: '자격증', provider: 'Global Career Link', duration: '6개월' },
      { title: 'MBA (국제경영 전공)', type: '교육', provider: '국내외 대학', duration: '2년' },
      { title: '신흥국 시장 개척 경험', type: '경험', provider: '아프리카/중앙아시아', duration: '1년' },
    ],
  },
]

const mentors = [
  { name: '김해외', title: '전 KOTRA 베트남 지사장', field: '베트남 시장 진출', rating: 4.9, reviews: 28 },
  { name: '이글로벌', title: '현대차 해외사업본부 상무', field: '글로벌 PM/법인 설립', rating: 4.8, reviews: 35 },
  { name: '박무역', title: '한국무역협회 수석연구원', field: 'FTA/무역 실무', rating: 4.7, reviews: 22 },
]

const levels = ['초급 (0-3년)', '중급 (3-7년)', '고급 (7-15년)', '전문가 (15년+)']

export default function CareerRoadmap() {
  const { user, profile } = useAuth()
  const [selectedJob, setSelectedJob] = useState(targetJobs[0].id)
  const [selectedLevel, setSelectedLevel] = useState(levels[1])
  const [recommendedPath, setRecommendedPath] = useState(defaultPath)
  const [competencyScores, setCompetencyScores] = useState({ regional: 72, industrial: 85, functional: 68, soft: 78, overall: 76 })
  const [loading, setLoading] = useState(true)

  // API에서 추천 데이터 로드
  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    async function loadRecommendations() {
      try {
        const targetRole = targetJobs.find((j) => j.id === selectedJob)
        const params = new URLSearchParams()
        if (targetRole) params.set('targetRole', targetRole.title)

        const res = await fetch(`/api/competency/recommendations?${params.toString()}`)
        if (!res.ok) throw new Error(`API 오류: ${res.status}`)

        const json = await res.json()
        const data = json.data

        if (data) {
          if (data.overall_score) {
            setCompetencyScores({
              regional: data.skill_gaps?.find((g: any) => g.area === '지역전문성')?.currentLevel === 'expert' ? 85 : 72,
              industrial: data.skill_gaps?.find((g: any) => g.area === '산업전문성')?.currentLevel === 'advanced' ? 85 : 80,
              functional: data.skill_gaps?.find((g: any) => g.area === '직무역량')?.currentLevel === 'advanced' ? 80 : 68,
              soft: data.skill_gaps?.find((g: any) => g.area === '소프트스킬')?.currentLevel === 'advanced' ? 85 : 78,
              overall: data.overall_score || 76
            })
          }

          // AI 추천 결과가 있으면 로드맵 업데이트
          if (data.ai_recommendation) {
            const ai = data.ai_recommendation
            const updatedPath = [
              {
                stage: '단기 (3-6개월)',
                items: (ai.recommendedEducations || []).slice(0, 2).map((e: any) => ({
                  title: e.name,
                  type: '교육' as const,
                  provider: e.provider,
                  duration: `${e.priority * 4}주`
                })),
              },
              {
                stage: '중기 (6-12개월)',
                items: (ai.recommendedCertifications || []).slice(0, 2).map((c: any) => ({
                  title: c.name,
                  type: '자격증' as const,
                  provider: c.organization,
                  duration: '12주'
                })),
              },
              {
                stage: '장기 (1-3년)',
                items: (ai.recommendedExperiences || []).slice(0, 2).map((ex: any) => ({
                  title: ex.description,
                  type: '경험' as const,
                  provider: '',
                  duration: '6개월'
                })),
              },
            ]

            // AI 데이터가 있으면 업데이트, 없으면 기본 유지
            if (updatedPath[0].items.length > 0 || updatedPath[1].items.length > 0) {
              setRecommendedPath(updatedPath)
            }
          }

          // 추천 교육/자격증 데이터로 로드맵 업데이트
          if (data.recommended_educations && data.recommended_educations.length > 0) {
            const eduItems = data.recommended_educations.map((e: any) => ({
              title: e.program || e.name,
              type: '교육' as const,
              provider: e.provider || '',
              duration: e.priority === 'high' ? '4주' : '8주'
            }))

            const certItems = data.recommended_certifications.map((c: any) => ({
              title: c.name,
              type: '자격증' as const,
              provider: c.category || c.organization || '',
              duration: '12주'
            }))

            setRecommendedPath([
              { stage: '단기 (3-6개월)', items: eduItems.slice(0, 2) },
              { stage: '중기 (6-12개월)', items: certItems.slice(0, 2) },
              { stage: '장기 (1-3년)', items: defaultPath[2].items },
            ])
          }
        }
      } catch (err) {
        console.error('추천 데이터 로드 실패:', err)
      } finally {
        setLoading(false)
      }
    }

    loadRecommendations()
  }, [user, selectedJob])

  if (!user) {
    return (
      <div className="text-center py-12">
        <div className="text-5xl mb-4">🔒</div>
        <p className="text-gray-600 mb-4">로그인이 필요합니다.</p>
        <Link href="/auth/login" className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors">
          로그인하기
        </Link>
      </div>
    )
  }

  const selectedJobData = targetJobs.find((j) => j.id === selectedJob)

  return (
    <div className="space-y-8">
      {/* Current Competency Summary */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-bold mb-1">현재 역량 분석 결과</h2>
            <p className="text-blue-100 text-sm">
              {profile?.name || '회원'}님의 현재 역량을 바탕으로 최적의 커리어 경로를 추천합니다.
            </p>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold">{competencyScores.overall}</div>
            <div className="text-xs text-blue-200">종합 역량 점수</div>
          </div>
        </div>
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="text-center">
            <div className="text-lg font-bold">{competencyScores.regional}</div>
            <div className="text-xs text-blue-200">지역전문성</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{competencyScores.industrial}</div>
            <div className="text-xs text-blue-200">산업전문성</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{competencyScores.functional}</div>
            <div className="text-xs text-blue-200">직무역량</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{competencyScores.soft}</div>
            <div className="text-xs text-blue-200">소프트스킬</div>
          </div>
        </div>
      </div>

      {/* Target Job Selection */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-900 mb-4">목표 직무 설정</h3>
        <p className="text-sm text-gray-500 mb-4">관심 있는 목표 직무를 선택하세요. AI가 맞춤형 로드맵을 추천합니다.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {targetJobs.map((job) => (
            <button
              key={job.id}
              onClick={() => setSelectedJob(job.id)}
              className={`p-4 rounded-xl border text-left transition-all ${
                selectedJob === job.id
                  ? 'border-blue-600 bg-blue-50 ring-2 ring-blue-200'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-blue-50/50'
              }`}
            >
              <div className="font-medium text-gray-900 text-sm">{job.title}</div>
              <div className="text-xs text-gray-500 mt-1">{job.desc}</div>
              <span className={`inline-block mt-2 text-xs px-2 py-0.5 rounded-full ${
                job.level === '전문가' ? 'bg-purple-100 text-purple-700' :
                job.level === '고급' ? 'bg-red-100 text-red-700' :
                job.level === '중급' ? 'bg-amber-100 text-amber-700' :
                'bg-green-100 text-green-700'
              }`}>
                {job.level}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Career Path Timeline */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">
            AI 추천 경력 개발 경로
            <span className="text-sm font-normal text-gray-500 ml-2">→ {selectedJobData?.title}</span>
          </h3>
          <select
            value={selectedLevel}
            onChange={(e) => setSelectedLevel(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-1.5 bg-white text-gray-700"
          >
            {levels.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <div className="relative">
          {/* Timeline line */}
          <div className="absolute left-0 md:left-1/2 top-0 bottom-0 w-0.5 bg-blue-100 hidden md:block"></div>
          
          <div className="space-y-8">
            {recommendedPath.map((stage, si) => (
              <div key={si} className="relative">
                {/* Stage header */}
                <div className="flex items-center mb-4">
                  <div className="hidden md:flex w-8 h-8 bg-blue-600 text-white rounded-full items-center justify-center text-sm font-bold absolute left-1/2 -translate-x-1/2 z-10">
                    {si + 1}
                  </div>
                  <div className="md:w-1/2 md:pr-12 md:text-right">
                    <h4 className="text-base font-bold text-blue-600">{stage.stage}</h4>
                  </div>
                  <div className="hidden md:block w-1/2 md:pl-12"></div>
                </div>

                {/* Items */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  {/* Left column for even items */}
                  <div className="space-y-3">
                    {stage.items.filter((_, i) => i % 2 === 0).map((item, ii) => (
                      <div key={ii} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 text-sm">{item.title}</div>
                            <div className="text-xs text-gray-500 mt-1">{item.provider}</div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
                            item.type === '교육' ? 'bg-blue-100 text-blue-700' :
                            item.type === '자격증' ? 'bg-purple-100 text-purple-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {item.type}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-2">소요기간: {item.duration}</div>
                      </div>
                    ))}
                  </div>
                  {/* Right column for odd items */}
                  <div className="space-y-3">
                    {stage.items.filter((_, i) => i % 2 === 1).map((item, ii) => (
                      <div key={ii} className="p-4 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 hover:bg-blue-50/50 transition-all">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 text-sm">{item.title}</div>
                            <div className="text-xs text-gray-500 mt-1">{item.provider}</div>
                          </div>
                          <span className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
                            item.type === '교육' ? 'bg-blue-100 text-blue-700' :
                            item.type === '자격증' ? 'bg-purple-100 text-purple-700' :
                            'bg-emerald-100 text-emerald-700'
                          }`}>
                            {item.type}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400 mt-2">소요기간: {item.duration}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mentor Recommendation */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">멘토 추천</h3>
          <Link href="/help/contact" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
            멘토 신청하기 →
          </Link>
        </div>
        <p className="text-sm text-gray-500 mb-6">
          목표 직무 분야의 경험 많은 멘토가 당신의 커리어 성장을 도와드립니다.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {mentors.map((mentor, i) => (
            <div key={i} className="p-5 bg-gray-50 rounded-xl border border-gray-100 hover:border-blue-200 hover:shadow-sm transition-all">
              <div className="flex items-center mb-3">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-sm mr-3">
                  {mentor.name[0]}
                </div>
                <div>
                  <div className="font-medium text-gray-900 text-sm">{mentor.name}</div>
                  <div className="text-xs text-gray-500">{mentor.title}</div>
                </div>
              </div>
              <div className="text-xs text-gray-600 mb-3 bg-white rounded-lg px-3 py-2 border border-gray-100">
                전문 분야: {mentor.field}
              </div>
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center">
                  <span className="text-amber-400 mr-1">★</span>
                  <span className="font-medium">{mentor.rating}</span>
                  <span className="ml-1">({mentor.reviews}건)</span>
                </div>
                <button className="text-blue-600 hover:text-blue-700 font-medium">
                  프로필 보기
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
