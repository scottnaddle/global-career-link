'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/hooks/useAuth'
import { useRouter } from 'next/navigation'

const LANGUAGE_OPTIONS = [
  '영어', '일본어', '중국어', '스페인어', '프랑스어',
  '독일어', '러시아어', '아랍어', '베트남어', '인도네시아어',
  '태국어', '포르투갈어', '힌디어', '기타'
]

const TEST_OPTIONS: Record<string, string[]> = {
  '영어': ['TOEIC', 'TOEFL', 'IELTS', 'OPIc', 'TEPS', 'G-TELP', 'FLEX'],
  '일본어': ['JLPT N1', 'JLPT N2', 'JLPT N3', 'JPT', 'SJPT'],
  '중국어': ['HSK 6급', 'HSK 5급', 'HSK 4급', 'TSC'],
  '기타': ['기타']
}

interface LanguageSkill {
  id: string
  language: string
  test_name: string | null
  score: string | null
  grade: string | null
  acquisition_date: string | null
  is_native: boolean | null
}

export default function LanguagesManager() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [skills, setSkills] = useState<LanguageSkill[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [formData, setFormData] = useState({
    language: '',
    test_name: '',
    score: '',
    grade: '',
    acquisition_date: '',
    is_native: false
  })

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/auth/login')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    if (user) {
      fetchSkills()
    }
  }, [user])

  const fetchSkills = async () => {
    try {
      const response = await fetch('/api/languages')
      const result = await response.json()
      if (response.ok) {
        setSkills(result.data || [])
      }
    } catch (error) {
      console.error('Failed to fetch languages:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked
      setFormData(prev => ({
        ...prev,
        is_native: checked,
        test_name: checked ? '' : prev.test_name
      }))
    } else if (name === 'language') {
      setFormData(prev => ({
        ...prev,
        language: value,
        test_name: ''
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const resetForm = () => {
    setFormData({
      language: '',
      test_name: '',
      score: '',
      grade: '',
      acquisition_date: '',
      is_native: false
    })
    setEditingId(null)
    setFormOpen(false)
    setMessage(null)
  }

  const openEdit = (skill: LanguageSkill) => {
    setFormData({
      language: skill.language,
      test_name: skill.test_name || '',
      score: skill.score || '',
      grade: skill.grade || '',
      acquisition_date: skill.acquisition_date || '',
      is_native: skill.is_native || false
    })
    setEditingId(skill.id)
    setFormOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setMessage(null)

    try {
      if (!formData.language) {
        throw new Error('언어를 선택하세요.')
      }

      const payload: any = {
        language: formData.language,
        test_name: formData.is_native ? '' : formData.test_name,
        score: formData.score || null,
        grade: formData.grade || null,
        acquisition_date: formData.acquisition_date || null,
        is_native: formData.is_native
      }

      let response
      if (editingId) {
        response = await fetch(`/api/languages/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      } else {
        response = await fetch('/api/languages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
      }

      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || '저장에 실패했습니다.')
      }

      setMessage({ type: 'success', text: editingId ? '어학 능력이 수정되었습니다.' : '어학 능력이 등록되었습니다.' })
      resetForm()
      fetchSkills()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('이 어학 능력 정보를 삭제하시겠습니까?')) return

    try {
      const response = await fetch(`/api/languages/${id}`, { method: 'DELETE' })
      const result = await response.json()
      if (!response.ok) {
        throw new Error(result.error || '삭제에 실패했습니다.')
      }
      setMessage({ type: 'success', text: '어학 능력이 삭제되었습니다.' })
      fetchSkills()
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message })
    }
  }

  const availableTests = formData.language
    ? TEST_OPTIONS[formData.language] || TEST_OPTIONS['기타']
    : []

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 메시지 */}
      {message && (
        <div className={message.type === 'success' ? 'success-message' : 'error-message'}>
          {message.text}
        </div>
      )}

      {/* 등록 버튼 / 폼 */}
      {!formOpen ? (
        <div className="flex justify-end">
          <button
            onClick={() => setFormOpen(true)}
            className="btn-primary flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>새 어학 능력 등록</span>
          </button>
        </div>
      ) : (
        <div className="card">
          <div className="card-header">
            <h3 className="text-lg font-semibold text-gray-900">
              {editingId ? '어학 능력 수정' : '새 어학 능력 등록'}
            </h3>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">언어 <span className="text-red-500">*</span></label>
                <select
                  name="language"
                  className="form-input"
                  value={formData.language}
                  onChange={handleChange}
                  required
                >
                  <option value="">언어를 선택하세요</option>
                  {LANGUAGE_OPTIONS.map(lang => (
                    <option key={lang} value={lang}>{lang}</option>
                  ))}
                </select>
              </div>

              <div className="form-group flex items-end pb-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    name="is_native"
                    checked={formData.is_native}
                    onChange={handleChange}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">원어민 수준 (시험 불필요)</span>
                </label>
              </div>
            </div>

            {!formData.is_native && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="form-group">
                  <label className="form-label">시험 종류 <span className="text-red-500">*</span></label>
                  <select
                    name="test_name"
                    className="form-input"
                    value={formData.test_name}
                    onChange={handleChange}
                    required={!formData.is_native}
                  >
                    <option value="">시험을 선택하세요</option>
                    {availableTests.map(test => (
                      <option key={test} value={test}>{test}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">점수</label>
                  <input
                    type="text"
                    name="score"
                    className="form-input"
                    placeholder="예: 950"
                    value={formData.score}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">등급</label>
                  <input
                    type="text"
                    name="grade"
                    className="form-input"
                    placeholder="예: Level 2"
                    value={formData.grade}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">취득일</label>
                  <input
                    type="date"
                    name="acquisition_date"
                    className="form-input"
                    value={formData.acquisition_date}
                    onChange={handleChange}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-2">
              <button type="button" onClick={resetForm} className="btn-secondary">
                취소
              </button>
              <button type="submit" disabled={saving} className="btn-primary flex items-center">
                {saving ? (
                  <>
                    <div className="loading-spinner-sm mr-2"></div>
                    저장 중...
                  </>
                ) : (
                  editingId ? '수정 완료' : '등록'
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 목록 */}
      {skills.length === 0 ? (
        <div className="card text-center py-12">
          <svg className="mx-auto w-12 h-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 5h12M9 3v2m0 4a7 7 0 016.32 4.46M12 19a7 7 0 01-7-7m7-7a4.5 4.5 0 00-3 1.5" />
          </svg>
          <h3 className="mt-4 text-lg font-medium text-gray-900">등록된 어학 능력이 없습니다</h3>
          <p className="mt-1 text-sm text-gray-500">새 어학 능력을 등록하여 해외사업 역량을 증명하세요.</p>
        </div>
      ) : (
        <div className="card overflow-hidden p-0">
          <table className="table">
            <thead className="table-header">
              <tr>
                <th className="table-header-cell">언어</th>
                <th className="table-header-cell">시험</th>
                <th className="table-header-cell">점수/등급</th>
                <th className="table-header-cell">취득일</th>
                <th className="table-header-cell">구분</th>
                <th className="table-header-cell text-right">관리</th>
              </tr>
            </thead>
            <tbody className="table-body">
              {skills.map((skill) => (
                <tr key={skill.id}>
                  <td className="table-cell font-medium">{skill.language}</td>
                  <td className="table-cell-muted">{skill.test_name || '-'}</td>
                  <td className="table-cell">
                    {skill.score && <span>{skill.score}</span>}
                    {skill.grade && <span className="ml-1 text-gray-500">({skill.grade})</span>}
                    {!skill.score && !skill.grade && '-'}
                  </td>
                  <td className="table-cell-muted">{skill.acquisition_date || '-'}</td>
                  <td className="table-cell">
                    {skill.is_native
                      ? <span className="badge badge-success">원어민</span>
                      : <span className="badge badge-info">시험</span>
                    }
                  </td>
                  <td className="table-cell text-right">
                    <button
                      onClick={() => openEdit(skill)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium mr-3"
                    >
                      수정
                    </button>
                    <button
                      onClick={() => handleDelete(skill.id)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      삭제
                    </button>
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
