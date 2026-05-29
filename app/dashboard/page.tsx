import { Metadata } from 'next'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'
import CompetencyDashboard from '@/components/dashboard/CompetencyDashboard'

export const metadata: Metadata = {
  title: '역량 분석 대시보드',
  description: '해외사업 전문가의 AI 역량 분석 대시보드입니다. 지역전문성, 산업전문성, 직무역량, 소프트스킬을 종합적으로 분석합니다.',
}

export default function DashboardPage() {
  return (
    <SidebarLayout
      title="역량 분석 대시보드"
      description="AI가 분석한 해외사업 역량을 한눈에 확인하고 커리어 방향을 설정하세요"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '역량 분석 대시보드' }
      ]}
      sidebar={<GlobalCareerSidebar />}
    >
      <CompetencyDashboard />
    </SidebarLayout>
  )
}
