import { Metadata } from 'next'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'
import CareerManageClient from '@/components/career/CareerManageClient'

export const metadata: Metadata = {
  title: '경력 관리',
  description: '등록된 해외사업 경력 정보를 관리하고 수정하세요.',
}

export default function CareerManagePage() {
  return (
    <SidebarLayout
      title="경력 관리"
      description="등록된 해외사업 경력 정보를 관리하고 수정하세요"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '대시보드', href: '/dashboard' },
        { label: '경력 관리' }
      ]}
      sidebar={<GlobalCareerSidebar />}
    >
      <CareerManageClient />
    </SidebarLayout>
  )
}
