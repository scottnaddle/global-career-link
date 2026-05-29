import { Metadata } from 'next'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'
import CertificateClient from '@/components/career/CertificateClient'

export const metadata: Metadata = {
  title: '경력 인증서',
  description: 'AI 분석 기반의 해외사업 전문가 경력 인증서를 발급받으세요.',
}

export default function CertificatePage() {
  return (
    <SidebarLayout
      title="경력 인증서"
      description="AI 분석 기반 해외사업 전문가 경력 인증서를 발급받으세요"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '대시보드', href: '/dashboard' },
        { label: '경력 인증서' }
      ]}
      sidebar={<GlobalCareerSidebar />}
    >
      <CertificateClient />
    </SidebarLayout>
  )
}
