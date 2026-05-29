import { Metadata } from 'next'
import Layout from '@/components/layout/Layout'
import LoginForm from '@/components/auth/LoginForm'

export const metadata: Metadata = {
  title: 'Global Career Link | 로그인',
  description: '해외사업 전문가 경력 인증 플랫폼 Global Career Link에 로그인하세요.',
}

export default function LoginPage() {
  return (
    <Layout>
      <div className="auth-container">
        <div className="auth-form">
          <div className="auth-header">
            <div className="mx-auto w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center mb-4">
              <span className="text-white font-bold text-lg">GCL</span>
            </div>
            <h2 className="auth-title">
              로그인
            </h2>
            <p className="auth-subtitle">
              Global Career Link에 로그인하여 해외사업 경력을 관리하세요
            </p>
          </div>

          <div className="auth-card">
            <LoginForm />
          </div>
        </div>
      </div>
    </Layout>
  )
}
