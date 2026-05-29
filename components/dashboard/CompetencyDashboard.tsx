'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'

interface CompetencyScore {
  label: string
  value: number
  description: string
}

const defaultCompetencies: CompetencyScore[] = [
  { label: '지역전문성', value: 72, description: '진출 지역 시장 이해도 및 현지 네트워크' },
  { label: '산업전문성', value: 85, description: '해당 산업 분야별 전문 지식 및 경험' },
  { label: '직무역량', value: 68, description: '계약, 협상, 법무, 물류 등 실무 역량' },
  { label: '소프트스킬', value: 78, description: '의사소통, 적응력, 리더십 등' },
]

const recentActivities = [
  { date: '2025-05-28', action: '경력 등록 완료', detail: '베트남 법인 설립 프로젝트' },
  { date: '2025-05-25', action: 'AI 역량 분석 갱신', detail: '3개월 만에 역량 점수 5점 상승' },
  { date: '2025-05-20', action: '인증서 발급 신청', detail: '해외사업 PM 인증서' },
  { date: '2025-05-15', action: '경력 증빙 서류 업로드', detail: '계약서, PM 확인서 등 5건' },
  { date: '2025-05-10', action: '커리어 로드맵 업데이트', detail: '목표: 해외법인장' },
]

const certificates = [
  { name: '해외사업 PMP', issuer: 'Global Career Link', date: '2025-03-15' },
  { name: '국제협상 전문가', issuer: '한국무역협회', date: '2024-11-20' },
  { name: 'FTA 활용 전문가', issuer: '관세청', date: '2024-08-10' },
]

const languages = [
  { name: '영어', level: '비즈니스 상급', score: 'TOEIC 950' },
  { name: '중국어', level: '비즈니스 중급', score: 'HSK 5급' },
  { name: '베트남어', level: '기초 회화', score: '' },
]

export default function CompetencyDashboard() {
  const { user, profile } = useAuth()
  const [competencies, setCompetencies] = useState<CompetencyScore[]>(defaultCompetencies)
  const [loading, setLoading] = useState(true)
  const [overallScore, setOverallScore] = useState(76)
  const [analysisSummary, setAnalysisSummary] = useState('')
  const [lastUpdated, setLastUpdated] = useState('')

  // API에서 역량 분석 데이터 로드
  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    async function loadAnalysis() {
      try {
        const res = await fetch('/api/competency?limit=1')
        if (!res.ok) throw new Error(`API 오류: ${res.status}`)

        const json = await res.json()
        const analyses = json.data || []

        if (analyses.length > 0) {
          const latest = analyses[0]
          const populated: CompetencyScore[] = []

          // 지역전문성 점수 계산
          const regional = latest.regional_expertise || []
          const rScore = regional.length > 0
            ? Math.min(100, Math.round(regional.reduce((sum: number, r: any) => {
                return sum + (r.level === 'expert' ? 90 : r.level === 'intermediate' ? 65 : 40)
              }, 0) / regional.length))
            : defaultCompetencies[0].value

          populated.push({ label: '지역전문성', value: rScore, description: '진출 지역 시장 이해도 및 현지 네트워크' })

          // 산업전문성 점수 계산
          const industrial = latest.industry_expertise || []
          const iScore = industrial.length > 0
            ? Math.min(100, Math.round(industrial.reduce((sum: number, i: any) => {
                return sum + (i.level === 'advanced' ? 85 : 60)
              }, 0) / industrial.length))
            : defaultCompetencies[1].value

          populated.push({ label: '산업전문성', value: iScore, description: '해당 산업 분야별 전문 지식 및 경험' })

          // 직무역량 점수 계산
          const functional = latest.functional_skills || []
          const fScore = functional.length > 0
            ? Math.min(100, Math.round(functional.reduce((sum: number, f: any) => {
                return sum + (f.level === 'advanced' ? 85 : 60)
              }, 0) / functional.length))
            : defaultCompetencies[2].value

          populated.push({ label: '직무역량', value: fScore, description: '계약, 협상, 법무, 물류 등 실무 역량' })

          // 소프트스킬 점수 계산
          const soft = latest.soft_skills || []
          const sScore = soft.length > 0
            ? Math.min(100, Math.round(soft.reduce((sum: number, s: any) => {
                return sum + (s.level === 'advanced' ? 85 : 60)
              }, 0) / soft.length))
            : defaultCompetencies[3].value

          populated.push({ label: '소프트스킬', value: sScore, description: '의사소통, 적응력, 리더십 등' })

          setCompetencies(populated)
          setOverallScore(latest.overall_score || Math.round(populated.reduce((s, c) => s + c.value, 0) / populated.length))
          setAnalysisSummary(latest.analysis_summary || '')
          setLastUpdated(latest.analyzed_at || '')
        }
      } catch (err) {
        console.error('역량 분석 데이터 로드 실패:', err)
        // 기본값 유지
      } finally {
        setLoading(false)
      }
    }

    loadAnalysis()
  }, [user])

  // 로딩 중일 때는 기본 점수로 표시
  const displayScore = overallScore || Math.round(
    competencies.reduce((sum, c) => sum + c.value, 0) / competencies.length
  )

  // Radar chart polygon points
  const radarPoints = (values: number[], size: number = 150) => {
    const cx = size / 2
    const cy = size / 2
    const angleStep = (2 * Math.PI) / values.length
    return values
      .map((val, i) => {
        const angle = angleStep * i - Math.PI / 2
        const r = (val / 100) * (size / 2 - 20)
        return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`
      })
      .join(' ')
  }

  const gridLines = [20, 40, 60, 80, 100]
  const labels = competencies.map((c) => c.label)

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

  return (
    <div className="space-y-8">
      {/* Welcome + Overall Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900">
                안녕하세요, {profile?.name || '회원'}님 👋
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                해외사업 역량을 꾸준히 발전시키고 계십니다. 최근 분석 결과를 확인해보세요.
              </p>
            </div>
            <span className="inline-flex items-center px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-medium rounded-full border border-emerald-200">
              최근 업데이트: {lastUpdated ? new Date(lastUpdated).toLocaleDateString('ko-KR') : '2025-05-28'}
            </span>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <div className="text-2xl font-bold text-blue-600">{competencies[0].value}</div>
              <div className="text-xs text-gray-500 mt-1">지역전문성</div>
            </div>
            <div className="text-center p-4 bg-emerald-50 rounded-xl">
              <div className="text-2xl font-bold text-emerald-600">{competencies[1].value}</div>
              <div className="text-xs text-gray-500 mt-1">산업전문성</div>
            </div>
            <div className="text-center p-4 bg-amber-50 rounded-xl">
              <div className="text-2xl font-bold text-amber-600">{competencies[2].value}</div>
              <div className="text-xs text-gray-500 mt-1">직무역량</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-xl">
              <div className="text-2xl font-bold text-purple-600">{competencies[3].value}</div>
              <div className="text-xs text-gray-500 mt-1">소프트스킬</div>
            </div>
          </div>
        </div>

        {/* Overall Score Card */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center flex flex-col items-center justify-center">
          <div className="text-sm text-gray-500 mb-2">종합 역량 점수</div>
          <div className="relative w-28 h-28 mb-3">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="50" fill="none" stroke="#e5e7eb" strokeWidth="8" />
              <circle
                cx="60" cy="60" r="50"
                fill="none"
                stroke="#2563eb"
                strokeWidth="8"
                strokeDasharray={`${(displayScore / 100) * 314} 314`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-blue-600">{displayScore}</span>
            </div>
          </div>
          <div className="text-sm text-gray-500">
            전월 대비 <span className="text-emerald-600 font-medium">+3점</span>
          </div>
          <Link
            href="/career/roadmap"
            className="mt-4 inline-flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            상세 분석 보기
            <svg className="ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Radar Chart + AI Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Chart */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">역량 분석 차트</h3>
          <div className="flex justify-center">
            <svg width="300" height="300" viewBox="0 0 300 300">
              {/* Grid lines */}
              {gridLines.map((line) => {
                const values = Array(4).fill(line)
                return (
                  <polygon
                    key={line}
                    points={radarPoints(values, 300)}
                    fill="none"
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                )
              })}
              {/* Axes */}
              {labels.map((_, i) => {
                const angle = (2 * Math.PI * i) / 4 - Math.PI / 2
                const r = 130
                const x = 150 + r * Math.cos(angle)
                const y = 150 + r * Math.sin(angle)
                return (
                  <line
                    key={i}
                    x1="150"
                    y1="150"
                    x2={x}
                    y2={y}
                    stroke="#e5e7eb"
                    strokeWidth="1"
                  />
                )
              })}
              {/* Data polygon */}
              <polygon
                points={radarPoints(competencies.map((c) => c.value), 300)}
                fill="rgba(37, 99, 235, 0.2)"
                stroke="#2563eb"
                strokeWidth="2"
              />
              {/* Data points */}
              {competencies.map((c, i) => {
                const angle = (2 * Math.PI * i) / 4 - Math.PI / 2
                const r = (c.value / 100) * 130
                const x = 150 + r * Math.cos(angle)
                const y = 150 + r * Math.sin(angle)
                return (
                  <circle key={i} cx={x} cy={y} r="4" fill="#2563eb" />
                )
              })}
              {/* Labels */}
              {labels.map((label, i) => {
                const angle = (2 * Math.PI * i) / 4 - Math.PI / 2
                const r = 145
                const x = 150 + r * Math.cos(angle)
                const y = 150 + r * Math.sin(angle)
                return (
                  <text
                    key={i}
                    x={x}
                    y={y}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs"
                    fill="#6b7280"
                    fontSize="13"
                    fontWeight="500"
                  >
                    {label}
                  </text>
                )
              })}
            </svg>
          </div>
        </div>

        {/* AI Analysis Summary */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-4">AI 분석 요약</h3>
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-blue-600 text-sm">💡</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 text-sm">강점 분석</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    산업전문성(85점)이 가장 높은 역량입니다. 특히 전자/IT 분야의 해외 진출 경험이 풍부하며, 
                    베트남과 인도네시아 시장에 대한 깊은 이해도를 보유하고 있습니다.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-amber-50 rounded-xl border border-amber-100">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-amber-600 text-sm">🎯</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 text-sm">개선 권장 사항</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    직무역량(68점) 향상을 위해 법인 설립 및 M&A 관련 교육을 추천합니다. 
                    또한 미주 지역 진출 경험을 쌓으면 글로벌 커리어에 도움이 됩니다.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
              <div className="flex items-start">
                <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                  <span className="text-emerald-600 text-sm">📈</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 text-sm">추천 경력 개발 방향</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    목표 직무(해외법인장) 달성을 위해 중동/아프리카 시장 경험과 
                    국제 계약 법률 지식을 보강하는 것을 추천합니다. 
                    <Link href="/career/roadmap" className="text-blue-600 hover:text-blue-700 ml-1 font-medium">
                      로드맵 보기 →
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Languages + Certificates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Language Proficiency */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">어학 현황</h3>
            <span className="text-xs text-gray-400">총 3개 언어</span>
          </div>
          <div className="space-y-3">
            {languages.map((lang, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-blue-600 text-sm">
                      {lang.name === '영어' ? '🇺🇸' : lang.name === '중국어' ? '🇨🇳' : '🇻🇳'}
                    </span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{lang.name}</div>
                    <div className="text-xs text-gray-500">{lang.level}</div>
                  </div>
                </div>
                {lang.score && (
                  <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded">{lang.score}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Certificates */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900">보유 자격증</h3>
            <span className="text-xs text-gray-400">총 3개</span>
          </div>
          <div className="space-y-3">
            {certificates.map((cert, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                    <span className="text-purple-600 text-sm">📜</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{cert.name}</div>
                    <div className="text-xs text-gray-500">{cert.issuer} · {cert.date}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Link
            href="/career/certificate"
            className="mt-4 inline-flex items-center text-sm text-blue-600 hover:text-blue-700 font-medium"
          >
            모든 자격증 보기
            <svg className="ml-1 w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-bold text-gray-900">최근 활동</h3>
          <span className="text-xs text-gray-400">최근 5건</span>
        </div>
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-blue-100"></div>
          <div className="space-y-6">
            {recentActivities.map((activity, i) => (
              <div key={i} className="relative pl-10">
                <div className="absolute left-2.5 top-1.5 w-3 h-3 bg-blue-600 rounded-full border-2 border-white shadow"></div>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-gray-900 text-sm">{activity.action}</span>
                    <span className="text-xs text-gray-400">{activity.date}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-0.5">{activity.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
