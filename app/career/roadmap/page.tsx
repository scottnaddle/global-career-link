import { Metadata } from 'next'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'
import CareerRoadmap from '@/components/career/CareerRoadmap'

export const metadata: Metadata = {
  title: '커리어 로드맵',
  description: 'AI가 추천하는 해외사업 전문가 커리어 로드맵을 확인하고 목표 달성을 위한 경력 개발 방향을 설정하세요.',
}

export default function CareerRoadmapPage() {
  return (
    <SidebarLayout
      title="커리어 로드맵"
      description="AI가 분석한 역량 기반으로 맞춤형 경력 개발 경로를 추천합니다"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: '커리어 로드맵' }
      ]}
      sidebar={<GlobalCareerSidebar />}
    >
      <CareerRoadmap />
    </SidebarLayout>
  )
}
