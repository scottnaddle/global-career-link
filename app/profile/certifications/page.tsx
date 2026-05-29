'use client'

import Layout, { SidebarLayout } from '@/components/layout/Layout'
import CertificationsManager from '@/components/profile/CertificationsManager'
import ProfileSidebar from '@/components/profile/ProfileSidebar'

export default function CertificationsPage() {
  return (
    <SidebarLayout
      title="자격증 관리"
      description="해외사업 관련 자격증을 등록하고 관리하세요"
      sidebar={<ProfileSidebar />}
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '프로필', href: '/profile' },
        { label: '자격증 관리' }
      ]}
    >
      <CertificationsManager />
    </SidebarLayout>
  )
}
