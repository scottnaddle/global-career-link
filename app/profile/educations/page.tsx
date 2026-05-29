'use client'

import Layout, { SidebarLayout } from '@/components/layout/Layout'
import EducationsManager from '@/components/profile/EducationsManager'
import ProfileSidebar from '@/components/profile/ProfileSidebar'

export default function EducationsPage() {
  return (
    <SidebarLayout
      title="교육 이수 관리"
      description="해외사업 관련 교육 이수 내역을 등록하고 관리하세요"
      sidebar={<ProfileSidebar />}
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '프로필', href: '/profile' },
        { label: '교육 이수' }
      ]}
    >
      <EducationsManager />
    </SidebarLayout>
  )
}
