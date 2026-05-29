'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

const PROGRAM_TYPES = [
  { value: 'degree', label: '학위 과정' },
  { value: 'certificate_course', label: '자격증 과정' },
  { value: 'professional_training', label: '전문 교육' },
  { value: 'language_course', label: '어학 과정' },
  { value: 'workshop', label: '워크숍' },
  { value: 'seminar', label: '세미나' },
  { value: 'online_course', label: '온라인 과정' }
]

const COMPLETION_STATUSES = [
  { value: 'completed', label: '이수 완료' },
  { value: 'in_progress', label: '진행 중' },
  { value: 'dropped', label: '중단' }
]

interface Education {
  id: string
  institution_name: string
  program_name: string
  program_type: string
  start_date: string | null
  end_date: string | null
  duration_hours: number | null
  completion_status: string | null
  description: string | null
}

export default function EducationsManager() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [educations, setEducations] = useState<Education[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [formData, setFormData] = useState({
    institution_name: '',
    program_name: '',
    program_type: '',
    start_date: '',
    end_date: '',
    duration_hours: '',
    completion_status: 'completed',
    description: ''
  })

  useEffect(() => {
    if (!authLoading && !user) router.push('/auth/login')
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) fetchEducations()
  }, [user])

  const fetchEducations = async () => {
    try {
      const response = await fetch('/api/educations')
      const result = await response.json()
      if (response.ok) setEducations(result.data || [])
    } catch (error) {
      console.error('Failed to fetch educations:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const resetForm = () => {
    setFormData({
      institution_name: '', program_name: '', program_type: '',
      start_date: '', end_date: '', duration_hours: '',
      completion_status: 'completed', description: ''
    })
    setEditingId(null)
    setFormOpen(false)
    setMessage(null)
  }

  const openEdit = (edu: Education) => {
    setFormData({
      institution_name: edu.institution_name,
      program_name: edu.program_name,
      program_type: edu.program_type,
      start_date: edu.start_date || '',
      end_date: edu.end_date || '',
      duration_hours: edu.duration_hours?.toString() || '',
      completion_status: edu.completion_status || 'completed',
      description: edu.description || ''
    })
    setEditingId(edu.id)
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      const payload = {
        institution_name: formData.institution_name,
        program_name: formData.program_name,
        program_type: formData.program_type,
        start_date: formData.start_date || null,
        end_date: formData.end_date || null,
        duration_hours: formData.duration_hours ? parseInt(formData.duration_hours) : null,
        completion_status: formData.completion_status,
        description: formData.description || null
      }

      let response
      if (editingId) {
        response = await fetch(`/api/educations/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        response = await fetch('/api/educations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      }

      const result = await response.json()
      if (!response.ok) throw new Error(result.error || '저장에 실패했습니다.')

      setMessage({ type: 'success', text: editingId ? '교육 이수 내역이 수정되었습니다.' : '교육 이수 내역이 등록되었습니다.' })
      resetForm()
      fetchEducations()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 교육 이수 내역을 삭제하시겠습니까?')) return
    try {
      const response = await fetch(`/api/educations/${id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || '삭제에 실패했습니다.')
      setMessage({ type: 'success', text: '교육 이수 내역이 삭제되었습니다.' })
      fetchEducations()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const getProgramTypeLabel = (value: string) => {
    return PROGRAM_TYPES.find(p => p.value === value)?.label || value
  }

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'completed': return <span className="badge badge-success">이수 완료</span>
      case 'in_progress': return <span className="badge badge-warning">진행 중</span>
      case 'dropped': return <span className="badge badge-danger">중단</span>
      default: return <span className="badge badge-secondary">{status || '-'}</span>
    }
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
            <span>새 교육 등록</span>
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingId ? '교육 이수 수정' : '새 교육 이수 등록'}
            </h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">교육 기관명 <span className="text-red-500">*</span></label>
                <input type="text" name="institution_name" className="form-input" placeholder="교육 기관명" value={formData.institution_name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">프로그램명 <span className="text-red-500">*</span></label>
                <input type="text" name="program_name" className="form-input" placeholder="프로그램명" value={formData.program_name} onChange={handleChange} required />
              </div>
              <div className="form-group">
                <label className="form-label">프로그램 유형 <span className="text-red-500">*</span></label>
                <select name="program_type" className="form-input" value={formData.program_type} onChange={handleChange} required>
                  <option value="">유형 선택</option>
                  {PROGRAM_TYPES.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">이수 상태</label>
                <select name="completion_status" className="form-input" value={formData.completion_status} onChange={handleChange}>
                  {COMPLETION_STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">시작일</label>
                <input type="date" name="start_date" className="form-input" value={formData.start_date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">종료일</label>
                <input type="date" name="end_date" className="form-input" value={formData.end_date} onChange={handleChange} />
              </div>
              <div className="form-group">
                <label className="form-label">교육 시간 (시간)</label>
                <input type="number" name="duration_hours" className="form-input" placeholder="예: 40" min={0} value={formData.duration_hours} onChange={handleChange} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">설명</label>
              <textarea name="description" className="form-input" rows={3} placeholder="교육 내용에 대한 설명을 입력하세요" value={formData.description} onChange={handleChange} />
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

      {educations.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="mx-auto w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 14l9-5-9-5-9 5 9 5z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">등록된 교육 이수 내역이 없습니다</h3>
          <p className="mt-1 text-sm text-gray-500">해외사업 관련 교육 이수 내역을 등록하세요.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">프로그램명</th>
                <th className="table-header-cell">기관</th>
                <th className="table-header-cell">유형</th>
                <th className="table-header-cell">기간</th>
                <th className="table-header-cell">상태</th>
                <th className="table-header-cell text-right">관리</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {educations.map((edu) => (
                <tr key={edu.id}>
                  <td className="table-cell font-medium">{edu.program_name}</td>
                  <td className="table-cell-muted">{edu.institution_name}</td>
                  <td className="table-cell"><span className="badge badge-info">{getProgramTypeLabel(edu.program_type)}</span></td>
                  <td className="table-cell-muted">
                    {edu.start_date && <span>{edu.start_date}</span>}
                    {edu.end_date && <span> ~ {edu.end_date}</span>}
                    {!edu.start_date && !edu.end_date && '-'}
                  </td>
                  <td className="table-cell">{getStatusBadge(edu.completion_status)}</td>
                  <td className="table-cell text-right">
                    <button onClick={() => openEdit(edu)} className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3">수정</button>
                    <button onClick={() => handleDelete(edu.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">삭제</button>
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
