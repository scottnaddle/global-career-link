'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

const CATEGORIES = [
  { value: 'trade_practice', label: '무역실무' },
  { value: 'global_business', label: '글로벌 비즈니스' },
  { value: 'project_management', label: '프로젝트 관리' },
  { value: 'language', label: '어학' },
  { value: 'legal_compliance', label: '법률/규제' },
  { value: 'industry_specific', label: '산업별 전문' },
  { value: 'finance_tax', label: '재무/세무' },
  { value: 'other', label: '기타' }
]

interface Certification {
  id: string
  name: string
  issuing_organization: string
  category: string
  certificate_number: string | null
  acquisition_date: string
  expiry_date: string | null
  status: string | null
}

export default function CertificationsManager() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [certifications, setCertifications] = useState<Certification[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    issuing_organization: '',
    category: '',
    certificate_number: '',
    acquisition_date: '',
    expiry_date: ''
  })

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login')
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) fetchCertifications()
  }, [user])

  const fetchCertifications = async () => {
    try {
      const response = await fetch('/api/certifications')
      const result = await response.json()
      if (response.ok) setCertifications(result.data || [])
    } catch (error) {
      console.error('Failed to fetch certifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const resetForm = () => {
    setFormData({ name: '', issuing_organization: '', category: '', certificate_number: '', acquisition_date: '', expiry_date: '' })
    setEditingId(null)
    setFormOpen(false)
    setMessage(null)
  }

  const openEdit = (cert: Certification) => {
    setFormData({
      name: cert.name,
      issuing_organization: cert.issuing_organization,
      category: cert.category,
      certificate_number: cert.certificate_number || '',
      acquisition_date: cert.acquisition_date,
      expiry_date: cert.expiry_date || ''
    })
    setEditingId(cert.id)
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const payload = {
        name: formData.name,
        issuing_organization: formData.issuing_organization,
        category: formData.category,
        certificate_number: formData.certificate_number || null,
        acquisition_date: formData.acquisition_date,
        expiry_date: formData.expiry_date || null
      }

      let response
      if (editingId) {
        response = await fetch(`/api/certifications/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        response = await fetch('/api/certifications', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      }

      const result = await response.json()
      if (!response.ok) throw new Error(result.error || '저장에 실패했습니다.')

      setMessage({ type: 'success', text: editingId ? '자격증이 수정되었습니다.' : '자격증이 등록되었습니다.' })
      resetForm()
      fetchCertifications()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 자격증 정보를 삭제하시겠습니까?')) return
    try {
      const response = await fetch(`/api/certifications/${id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || '삭제에 실패했습니다.')
      setMessage({ type: 'success', text: '자격증이 삭제되었습니다.' })
      fetchCertifications()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const getCategoryLabel = (value: string) => {
    return CATEGORIES.find(c => c.value === value)?.label || value
  }

  if (authLoading || loading) {
    return <div className="flex items-center justify-center py-20"><div className="loading-spinner"></div></div>
  }

  return (
    <div className="space-y-6">
      {message && (
        <div className={message.type === 'success' ? 'success-message' : 'error-message'}>{message.text}</div>
      )}

      {!formOpen ? (
        <div className="flex justify-end">
          <button onClick={() => setFormOpen(true)} className="btn-primary flex items-center space-x-2">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>새 자격증 등록</span>
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingId ? '자격증 수정' : '새 자격증 등록'}
            </h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">자격증명 <span className="text-red-500">*</span></label>
                <input type="text" name="name" className="form-input" placeholder="자격증명을 입력하세요" value={formData.name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">발급기관 <span className="text-red-500">*</span></label>
                <input type="text" name="issuing_organization" className="form-input" placeholder="발급기관명" value={formData.issuing_organization} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">분류 <span className="text-red-500">*</span></label>
                <select name="category" className="form-input" value={formData.category} onChange={handleChange} required>
                  <option value="">분류를 선택하세요</option>
                  {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">자격증 번호</label>
                <input type="text" name="certificate_number" className="form-input" placeholder="선택사항" value={formData.certificate_number} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">취득일 <span className="text-red-500">*</span></label>
                <input type="date" name="acquisition_date" className="form-input" value={formData.acquisition_date} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">만료일</label>
                <input type="date" name="expiry_date" className="form-input" value={formData.expiry_date} onChange={handleChange} />
              </div>
            </div>
            <div className="flex justify-end space-x-3 pt-2">
              <button type="button" onClick={resetForm} className="btn-secondary">취소</button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center">
                {saving ? <><div className="loading-spinner-sm mr-2"></div>저장 중...</> : (editingId ? '수정 완료' : '등록')}
              </button>
            </div>
          </form>
        </div>
      )}

      {certifications.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="mx-auto w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">등록된 자격증이 없습니다</h3>
          <p className="mt-1 text-sm text-gray-500">보유한 자격증을 등록하고 관리하세요.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">자격증명</th>
                <th className="table-header-cell">발급기관</th>
                <th className="table-header-cell">분류</th>
                <th className="table-header-cell">취득일</th>
                <th className="table-header-cell">만료일</th>
                <th className="table-header-cell text-right">관리</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {certifications.map((cert) => (
                <tr key={cert.id}>
                  <td className="table-cell font-medium">{cert.name}</td>
                  <td className="table-cell-muted">{cert.issuing_organization}</td>
                  <td className="table-cell"><span className="badge badge-info">{getCategoryLabel(cert.category)}</span></td>
                  <td className="table-cell-muted">{cert.acquisition_date}</td>
                  <td className="table-cell-muted">{cert.expiry_date || '-'}</td>
                  <td className="table-cell text-right">
                    <button onClick={() => openEdit(cert)} className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">수정</button>
                    <button onClick={() => handleDelete(cert.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">삭제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
