'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

const REGIONS = [
  '동남아', '북미', '유럽', '중남미', '중동',
  '아프리카', '중국', '일본', '인도', '호주'
]

const INDUSTRIES = [
  'IT', '소비재', '자동차', '배터리', '반도체',
  '에너지', '플랜트', '방산', '바이오', '화장품',
  '물류', '금융'
]

interface ProfileFormData {
  name: string
  phone: string
  nationality: string
  linkedin_url: string
  available_for_consulting: boolean
  preferred_regions: string[]
  preferred_industries: string[]
  total_overseas_months: number | null
}

export default function ProfileForm() {
  const { user, profile, loading: authLoading } = useAuth()
  const router = useRouter()
  const [formData, setFormData] = useState<ProfileFormData>({
    name: '',
    phone: '',
    nationality: '',
    linkedin_url: '',
    available_for_consulting: false,
    preferred_regions: [],
    preferred_industries: [],
    total_overseas_months: null
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        nationality: profile.nationality || '',
        linkedin_url: profile.linkedin_url || '',
        available_for_consulting: profile.available_for_consulting || false,
        preferred_regions: profile.preferred_regions || [],
        preferred_industries: profile.preferred_industries || [],
        total_overseas_months: profile.total_overseas_months || null
      })
    }
  }, [profile])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({ ...prev, [name]: checked }))
    } else if (name === 'total_overseas_months') {
      setFormData(prev => ({ ...prev, total_overseas_months: value ? parseInt(value) : null }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const toggleRegion = (region: string) => {
    setFormData(prev => ({
      ...prev,
      preferred_regions: prev.preferred_regions.includes(region)
        ? prev.preferred_regions.filter(r => r !== region)
        : [...prev.preferred_regions, region]
    }))
  }

  const toggleIndustry = (industry: string) => {
    setFormData(prev => ({
      ...prev,
      preferred_industries: prev.preferred_industries.includes(industry)
        ? prev.preferred_industries.filter(i => i !== industry)
        : [...prev.preferred_industries, industry]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const response = await fetch('/api/profiles', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || '프로필 저장에 실패했습니다.')
      }

      setMessage({ type: 'success', text: '프로필이 성공적으로 저장되었습니다.' })
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  if (!user) return null

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* 기본 정보 */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">기본 정보</h3>
          <p className="text-sm text-gray-500 mt-1">해외사업 전문가로서의 기본 정보를 입력하세요</p>
        </div>

        <div className="space-y-6">
          {/* 프로필 사진 */}
          <div className="flex items-center space-x-4">
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-10 h-10 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">프로필 사진</p>
              <p className="text-xs text-gray-500 mt-1">준비 중입니다</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="name" className="form-label">이름</label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-input"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone" className="form-label">연락처</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                className="form-input"
                placeholder="010-0000-0000"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="nationality" className="form-label">국적</label>
              <input
                type="text"
                id="nationality"
                name="nationality"
                className="form-input"
                placeholder="대한민국"
                value={formData.nationality}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="email" className="form-label">이메일</label>
              <input
                type="email"
                id="email"
                className="form-input bg-gray-50"
                value={user?.email || ''}
                disabled
              />
              <p className="text-xs text-gray-400 mt-1">이메일은 변경할 수 없습니다</p>
            </div>
          </div>
        </div>
      </div>

      {/* 해외사업 전문가 정보 */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">해외사업 전문가 정보</h3>
          <p className="text-sm text-gray-500 mt-1">해외사업 전문가로서의 역량과 선호 분야를 설정하세요</p>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="form-group">
              <label htmlFor="linkedin_url" className="form-label">LinkedIn URL</label>
              <input
                type="url"
                id="linkedin_url"
                name="linkedin_url"
                className="form-input"
                placeholder="https://linkedin.com/in/..."
                value={formData.linkedin_url}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="total_overseas_months" className="form-label">총 해외근무 경력 (개월)</label>
              <input
                type="number"
                id="total_overseas_months"
                name="total_overseas_months"
                className="form-input"
                placeholder="예: 36"
                min={0}
                value={formData.total_overseas_months ?? ''}
                onChange={handleChange}
              />
            </div>
          </div>

          {/* 컨설팅 가능 여부 */}
          <div className="flex items-center space-x-3 py-2">
            <button
              type="button"
              role="switch"
              aria-checked={formData.available_for_consulting}
              onClick={() => setFormData(prev => ({ ...prev, available_for_consulting: !prev.available_for_consulting }))}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                formData.available_for_consulting ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  formData.available_for_consulting ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <div>
              <span className="text-sm font-medium text-gray-900">컨설팅 가능</span>
              <p className="text-xs text-gray-500">해외사업 컨설팅이 가능한 경우 설정하세요</p>
            </div>
          </div>

          {/* 선호 진출 지역 */}
          <div>
            <label className="form-label">선호 진출 지역 (다중 선택)</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {REGIONS.map((region) => (
                <button
                  key={region}
                  type="button"
                  onClick={() => toggleRegion(region)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    formData.preferred_regions.includes(region)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {region}
                </button>
              ))}
            </div>
          </div>

          {/* 선호 산업 분야 */}
          <div>
            <label className="form-label">선호 산업 분야 (다중 선택)</label>
            <div className="flex flex-wrap gap-2 mt-2">
              {INDUSTRIES.map((industry) => (
                <button
                  key={industry}
                  type="button"
                  onClick={() => toggleIndustry(industry)}
                  className={`px-3 py-1.5 text-sm rounded-full border transition-colors ${
                    formData.preferred_industries.includes(industry)
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400'
                  }`}
                >
                  {industry}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 메시지 */}
      {message && (
        <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
          {message.text}
        </div>
      )}

      {/* 저장 버튼 */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="btn-primary px-8 py-2.5 flex items-center"
        >
          {saving ? (
            <>
              <div className="loading-spinner-sm mr-2"></div>
              저장 중...
            </>
          ) : (
            '프로필 저장'
          )}
        </button>
      </div>
    </form>
  )
}
