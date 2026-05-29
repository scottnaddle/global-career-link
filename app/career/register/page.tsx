import { Metadata } from 'next'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'
import GlobalCareerForm from '@/components/career/GlobalCareerForm'

export const metadata: Metadata = {
  title: '경력 등록',
  description: '해외사업 경력 정보를 등록하세요. 진출 국가, 사업 유형, 계약 금액 등 해외사업 특화 정보를 입력할 수 있습니다.',
}

export default function CareerRegisterPage() {
  return (
    <SidebarLayout
      title="경력 등록"
      description="해외사업 경력 정보를 등록하고 AI 역량 분석을 받아보세요"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '대시보드', href: '/dashboard' },
        { label: '경력 등록' }
      ]}
      sidebar={<GlobalCareerSidebar />}
    >
      <div className="max-w-4xl mx-auto">
        <GlobalCareerForm />
      </div>
    </SidebarLayout>
  )
}
