import { Metadata } from 'next'
import Layout from '@/components/layout/Layout'
import SignupForm from '@/components/auth/SignupForm'

export const metadata: Metadata = {
  title: 'Global Career Link | 회원가입',
  description: '해외사업 전문가 경력 인증 플랫폼 Global Career Link에 회원가입하고 글로벌 커리어를 관리하세요.',
}

export default function SignupPage() {
  return (
    <Layout>
      <div className="auth-container">
        <div className="auth-form max-w-2xl">
          <div className="auth-header">
            <div className="mx-auto w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
              <span className="text-white font-bold text-lg">GCL</span>
            </div>
            <h2 className="auth-title">
              회원가입
            </h2>
            <p className="auth-subtitle">
              Global Career Link에 가입하여 해외사업 전문가로서의 경력을 체계적으로 관리하세요
            </p>
          </div>

          <div className="auth-card">
            <SignupForm />
          </div>
        </div>
      </div>
    </Layout>
  )
}
