'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Tag {
  id: string
  label: string
}

const countries = [
  { id: 'vn', label: '베트남' },
  { id: 'cn', label: '중국' },
  { id: 'jp', label: '일본' },
  { id: 'us', label: '미국' },
  { id: 'eu', label: '유럽' },
  { id: 'id', label: '인도네시아' },
  { id: 'in', label: '인도' },
  { id: 'th', label: '태국' },
  { id: 'sg', label: '싱가포르' },
  { id: 'my', label: '말레이시아' },
  { id: 'ph', label: '필리핀' },
  { id: 'mx', label: '멕시코' },
  { id: 'br', label: '브라질' },
  { id: 'ae', label: 'UAE' },
  { id: 'sa', label: '사우디아라비아' },
  { id: 'au', label: '호주' },
]

const industries = [
  '전자/IT', '자동차/부품', '화장품/뷰티', '식품/농수산', '기계/설비',
  '화학/정유', '제약/바이오', '패션/섬유', '건설/플랜트', '물류/유통',
  '금융/보험', '콘텐츠/게임', '에너지/환경', '방산/항공', '기타',
]

const businessTypes = [
  '수출', '수입', '기술 라이선싱', '합작법인(JV) 설립',
  '현지법인 설립', 'M&A', '프로젝트 수주', 'OEM/ODM',
  '프랜차이즈', '마케팅/판촉', '기술이전', '컨설팅',
]

const roles = [
  'PM(프로젝트 총괄)', '협상 담당', '마케팅/영업', '법무/계약',
  '물류/무역', '재무/회계', '기술 지원', '현지 법인장',
  '시장 조사', '인허가/인증', '생산/품질', '기타',
]

const currencies = [
  'KRW (원)', 'USD (달러)', 'JPY (엔)', 'CNY (위안)',
  'EUR (유로)', 'VND (동)', 'SGD (싱가포르 달러)', '기타',
]

export default function GlobalCareerForm() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    companyName: '',
    position: '',
    startDate: '',
    endDate: '',
    description: '',
    achievements: '',
  })
  const [selectedCountries, setSelectedCountries] = useState<Tag[]>([])
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([])
  const [selectedBusinessTypes, setSelectedBusinessTypes] = useState<string[]>([])
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [contractAmount, setContractAmount] = useState('')
  const [currency, setCurrency] = useState('USD (달러)')
  const [submitting, setSubmitting] = useState(false)

  // Mock AI keywords
  const aiKeywords = [
    '국제 협상', '크로스보더 계약', '현지 인력 관리',
    '수출입 통관', '환율 리스크 관리', '문화 간 커뮤니케이션',
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    setSubmitting(false)
    router.push('/dashboard')
  }

  const handleSaveDraft = async () => {
    // Simulate saving draft
    await new Promise((resolve) => setTimeout(resolve, 500))
    alert('임시 저장되었습니다.')
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 기본 정보 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-1">기본 정보</h2>
        <p className="text-sm text-gray-500 mb-6">해당 경력의 기본 정보를 입력해주세요.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              회사/기관명 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
              placeholder="예: ㈜글로벌무역"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              직책/역할 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
              placeholder="예: 해외사업팀장"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              시작일 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              종료일
            </label>
            <input
              type="date"
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
            />
          </div>
        </div>
      </div>

      {/* 해외사업 특화 정보 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-1">해외사업 특화 정보</h2>
        <p className="text-sm text-gray-500 mb-6">진출 국가, 산업 분야, 사업 유형 등을 선택해주세요.</p>

        {/* 진출 국가/지역 - 태그 선택 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            진출 국가/지역 <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2 mb-2">
            {countries.map((country) => {
              const isSelected = selectedCountries.some((c) => c.id === country.id)
              return (
                <button
                  key={country.id}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedCountries(selectedCountries.filter((c) => c.id !== country.id))
                    } else {
                      setSelectedCountries([...selectedCountries, country])
                    }
                  }}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                  }`}
                >
                  {country.label}
                </button>
              )
            })}
          </div>
          {selectedCountries.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-2">
              {selectedCountries.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center px-2.5 py-1 bg-blue-50 text-blue-700 text-xs rounded-full border border-blue-200"
                >
                  {tag.label}
                  <button
                    type="button"
                    onClick={() => setSelectedCountries(selectedCountries.filter((c) => c.id !== tag.id))}
                    className="ml-1.5 text-blue-400 hover:text-blue-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* 산업 분야 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            산업 분야 <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {industries.map((industry) => {
              const isSelected = selectedIndustries.includes(industry)
              return (
                <button
                  key={industry}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedIndustries(selectedIndustries.filter((i) => i !== industry))
                    } else {
                      setSelectedIndustries([...selectedIndustries, industry])
                    }
                  }}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    isSelected
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-emerald-400 hover:text-emerald-600'
                  }`}
                >
                  {industry}
                </button>
              )
            })}
          </div>
        </div>

        {/* 사업 유형 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            사업 유형 <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-wrap gap-2">
            {businessTypes.map((type) => {
              const isSelected = selectedBusinessTypes.includes(type)
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedBusinessTypes(selectedBusinessTypes.filter((t) => t !== type))
                    } else {
                      setSelectedBusinessTypes([...selectedBusinessTypes, type])
                    }
                  }}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    isSelected
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-purple-400 hover:text-purple-600'
                  }`}
                >
                  {type}
                </button>
              )
            })}
          </div>
        </div>

        {/* 수행 역할 */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            수행 역할
          </label>
          <div className="flex flex-wrap gap-2">
            {roles.map((role) => {
              const isSelected = selectedRoles.includes(role)
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    if (isSelected) {
                      setSelectedRoles(selectedRoles.filter((r) => r !== role))
                    } else {
                      setSelectedRoles([...selectedRoles, role])
                    }
                  }}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-all ${
                    isSelected
                      ? 'bg-amber-600 text-white border-amber-600'
                      : 'bg-white text-gray-600 border-gray-300 hover:border-amber-400 hover:text-amber-600'
                  }`}
                >
                  {role}
                </button>
              )
            })}
          </div>
        </div>

        {/* 계약 금액 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              계약 금액
            </label>
            <div className="flex">
              <input
                type="text"
                value={contractAmount}
                onChange={(e) => setContractAmount(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-l-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
                placeholder="예: 5,000,000"
              />
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="px-3 py-2.5 border border-l-0 border-gray-300 rounded-r-lg bg-gray-50 text-sm text-gray-700 focus:ring-2 focus:ring-blue-500 outline-none"
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* 상세 내용 */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-gray-900 mb-1">상세 내용</h2>
        <p className="text-sm text-gray-500 mb-6">경력에 대한 상세 설명과 핵심 성과를 입력해주세요.</p>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            경력 상세 설명 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm resize-y"
            placeholder="해당 경력에서 수행한 업무와 성과를 상세히 작성해주세요. (예: 베트남 현지법인 설립 프로젝트 총괄, 현지 파트너사 발굴 및 계약 체결 등)"
            required
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            핵심 성과
          </label>
          <textarea
            value={formData.achievements}
            onChange={(e) => setFormData({ ...formData, achievements: e.target.value })}
            rows={3}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm resize-y"
            placeholder="구체적인 수치와 결과를 포함하여 작성해주세요. (예: 연간 수출액 200% 성장, 현지 시장 점유율 15% 달성)"
          />
        </div>
      </div>

      {/* AI 역량 키워드 */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <div className="flex items-center mb-4">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center mr-3">
            <span className="text-white text-sm">🤖</span>
          </div>
          <h2 className="text-lg font-bold text-gray-900">AI 역량 키워드 (자동 분석)</h2>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          입력하신 경력 정보를 바탕으로 AI가 자동 분석한 역량 키워드입니다. 수정이 필요한 경우 직접 편집할 수 있습니다.
        </p>
        <div className="flex flex-wrap gap-2">
          {aiKeywords.map((keyword, i) => (
            <span
              key={i}
              className="inline-flex items-center px-3 py-1.5 bg-white text-blue-700 text-sm rounded-full border border-blue-200 shadow-sm"
            >
              {keyword}
              <button
                type="button"
                className="ml-2 text-blue-300 hover:text-blue-600"
                onClick={() => {}}
              >
                ×
              </button>
            </span>
          ))}
          <button
            type="button"
            className="px-3 py-1.5 text-sm text-blue-600 border border-dashed border-blue-300 rounded-full hover:bg-blue-50 transition-colors"
          >
            + 키워드 추가
          </button>
        </div>
      </div>

      {/* Submit Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 justify-end">
        <button
          type="button"
          onClick={handleSaveDraft}
          className="px-6 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          임시 저장
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="px-8 py-3 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center"
        >
          {submitting ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              등록 중...
            </>
          ) : (
            '경력 등록하기'
          )}
        </button>
      </div>
    </form>
  )
}
