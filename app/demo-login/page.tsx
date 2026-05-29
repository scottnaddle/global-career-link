'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

type DemoRole = 'admin' | 'corporate' | 'user'

const DEMO_ACCOUNTS: Record<DemoRole, {
  label: string
  name: string
  email: string
  company: string
  description: string
  badge: string
  color: string
}> = {
  admin: {
    label: '시스템 관리자',
    name: '김관리',
    email: 'admin@gcl.kr',
    company: 'Global Career Link',
    description: '회원 관리, 인증서 심사, 시스템 설정 등 모든 관리 기능에 접근 가능',
    badge: 'Master',
    color: 'from-red-500 to-red-700',
  },
  corporate: {
    label: '기업 인사담당자',
    name: '최팀장',
    email: 'hr@company.kr',
    company: '글로벌테크㈜',
    description: '인재 검색, 채용 제안, 지원자 관리 등 기업 전용 기능 사용 가능',
    badge: 'Enterprise',
    color: 'from-blue-500 to-blue-700',
  },
  user: {
    label: '일반 사용자 (해외사업 전문가)',
    name: '김민준',
    email: 'minjun@gcl.kr',
    company: '해외사업부, 글로벌전자㈜',
    description: '경력 등록, AI 역량 분석, 커리어 로드맵, 인증서 발급 등 모든 개인 기능 사용 가능',
    badge: 'Expert',
    color: 'from-emerald-500 to-emerald-700',
  },
}

const DEMO_MOCK_PROFILES: Record<DemoRole, any> = {
  admin: {
    id: 'demo-admin-0001',
    name: '김관리',
    nationality: '대한민국',
    email: 'admin@gcl.kr',
    available_for_consulting: false,
    total_overseas_exp_months: 0,
    preferred_regions: [],
    preferred_industries: [],
    user_type: 'corporate',
    company_name: 'Global Career Link',
    status: 'active',
  },
  corporate: {
    id: 'demo-corp-0001',
    name: '최팀장',
    nationality: '대한민국',
    email: 'hr@company.kr',
    available_for_consulting: false,
    total_overseas_exp_months: 36,
    preferred_regions: ['중동', '동남아'],
    preferred_industries: ['에너지', '플랜트'],
    user_type: 'corporate',
    company_name: '글로벌테크㈜',
    status: 'active',
  },
  user: {
    id: 'demo-user-0001',
    name: '김민준',
    nationality: '대한민국',
    email: 'minjun@gcl.kr',
    available_for_consulting: true,
    total_overseas_exp_months: 48,
    preferred_regions: ['동남아', '베트남', '인도네시아'],
    preferred_industries: ['IT', '소비재', '화장품'],
    user_type: 'individual',
    status: 'active',
  },
}

export default function DemoLoginPage() {
  const router = useRouter()
  const [selected, setSelected] = useState<DemoRole | null>(null)
  const [loggingIn, setLoggingIn] = useState(false)

  const handleLogin = (role: DemoRole) => {
    setSelected(role)
    setLoggingIn(true)

    // 데모 모드 정보를 localStorage에 저장
    const demoData = {
      role,
      user: {
        id: DEMO_MOCK_PROFILES[role].id,
        email: DEMO_ACCOUNTS[role].email,
        user_metadata: { name: DEMO_ACCOUNTS[role].name },
      },
      profile: DEMO_MOCK_PROFILES[role],
    }

    localStorage.setItem('gcl_demo_mode', JSON.stringify(demoData))

    // 잠시 지연 후 대시보드로 이동
    setTimeout(() => {
      router.push('/dashboard')
    }, 800)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* 헤더 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-blue-600 rounded-2xl mb-4">
            <span className="text-white font-bold text-xl">GCL</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">데모 로그인</h1>
          <p className="text-gray-500">
            Supabase 없이 바로 체험해보세요. 실제 데이터는 저장되지 않습니다.
          </p>
        </div>

        {/* 데모 계정 선택 */}
        <div className="space-y-4">
          {(Object.entries(DEMO_ACCOUNTS) as [DemoRole, typeof DEMO_ACCOUNTS[DemoRole]][]).map(([role, account]) => (
            <button
              key={role}
              onClick={() => handleLogin(role)}
              disabled={loggingIn && selected === role}
              className={`w-full text-left p-6 rounded-2xl border-2 transition-all ${
                selected === role && loggingIn
                  ? 'border-blue-500 bg-blue-50 shadow-lg scale-[1.02]'
                  : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-md hover:-translate-y-0.5'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`px-3 py-1 rounded-full text-xs font-bold text-white bg-gradient-to-r ${account.color}`}>
                      {account.badge}
                    </div>
                    <span className="text-sm font-medium text-gray-500">{account.label}</span>
                  </div>
                  <div className="text-xl font-bold text-gray-900 mb-1">{account.name}</div>
                  <div className="text-sm text-gray-500 mb-1">{account.email}</div>
                  <div className="text-sm text-gray-400">{account.company}</div>
                  <p className="text-sm text-gray-400 mt-2">{account.description}</p>
                </div>
                <div className="ml-4 flex items-center">
                  {selected === role && loggingIn ? (
                    <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* 안내 메시지 */}
        <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-start gap-3">
            <span className="text-amber-500 text-lg">⚠️</span>
            <div className="text-sm text-amber-800">
              <p className="font-medium mb-1">데모 모드 안내</p>
              <p>
                이 모드는 로컬 저장소를 기반으로 한 <strong>프론트엔드 데모</strong>입니다.
                데이터는 브라우저에만 저장되며 새로고침 시 초기화됩니다.
              </p>
              <p className="mt-1">
                Supabase 연동 후 실제 운영 계정을 만들려면{' '}
                <Link href="/auth/signup" className="text-blue-600 underline">회원가입</Link>을 이용하세요.
              </p>
            </div>
          </div>
        </div>

        {/* 홈으로 */}
        <div className="text-center mt-6">
          <Link href="/" className="text-sm text-gray-400 hover:text-gray-600 underline">
            홈으로 돌아가기
          </Link>
        </div>
      </div>
    </div>
  )
}
