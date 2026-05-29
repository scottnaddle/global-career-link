'use client'

import Layout, { SidebarLayout } from '@/components/layout/Layout'
import ProfileForm from '@/components/profile/ProfileForm'
import ProfileSidebar from '@/components/profile/ProfileSidebar'

export default function ProfilePage() {
  return (
    <SidebarLayout
      title="프로필 편집"
      description="해외사업 전문가로서의 프로필 정보를 관리하세요"
      sidebar={<ProfileSidebar />}
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '프로필 편집' }
      ]}
    >
      <ProfileForm />
    </SidebarLayout>
  )
}
