'use client'

import Layout, { SidebarLayout } from '@/components/layout/Layout'
import LanguagesManager from '@/components/profile/LanguagesManager'
import ProfileSidebar from '@/components/profile/ProfileSidebar'

export default function LanguagesPage() {
  return (
    <SidebarLayout
      title="어학 능력 관리"
      description="보유한 어학 능력과 시험 성적을 등록하고 관리하세요"
      sidebar={<ProfileSidebar />}
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '프로필', href: '/profile' },
        { label: '어학 능력' }
      ]}
    >
      <LanguagesManager />
    </SidebarLayout>
  )
}
