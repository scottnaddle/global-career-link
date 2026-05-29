import Link from 'next/link'
import Layout from '@/components/layout/Layout'

export default function HomePage() {
  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-blue-300 rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-indigo-300 rounded-full blur-3xl"></div>
        </div>
        <div className="container mx-auto px-4 py-24 md:py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center px-3 py-1 bg-blue-500/30 rounded-full text-sm text-blue-100 mb-6 backdrop-blur-sm border border-blue-400/30">
              <span className="w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse"></span>
              AI 기반 해외사업 경력 인증 플랫폼
            </div>
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight">
              당신의 해외사업 경력,<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-300">AI로 증명하세요</span>
            </h1>
            <p className="text-xl md:text-2xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
              AI 기술로 해외사업 전문가의 경력을 체계적으로 분석하고 인증하여<br className="hidden md:block" />
              글로벌 시장에서 당신의 가치를 입증하세요
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/auth/signup"
                className="group inline-flex items-center justify-center px-8 py-4 bg-white text-blue-700 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
              >
                지금 시작하기
                <svg className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/30 text-white rounded-xl font-bold text-lg hover:bg-white/10 transition-all backdrop-blur-sm"
              >
                서비스 소개 보기
                <svg className="ml-2 w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white border-b border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div className="p-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">12,500+</div>
              <div className="text-gray-500 text-sm">등록된 해외사업 전문가</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">8,200+</div>
              <div className="text-gray-500 text-sm">발급된 경력 인증서</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">95개국</div>
              <div className="text-gray-500 text-sm">진출 국가 수</div>
            </div>
            <div className="p-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">4.8/5</div>
              <div className="text-gray-500 text-sm">사용자 만족도</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              해외사업 전문가를 위한 올인원 솔루션
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              AI 기술로 당신의 해외사업 경력을 분석하고 인증하여 글로벌 커리어를 한 단계 업그레이드하세요
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">경력 등록</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                해외 진출 국가, 사업 유형, 계약 규모 등 해외사업 특화 경력 정보를 체계적으로 등록하세요.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-14 h-14 bg-emerald-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">AI 역량 분석</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                AI가 당신의 경력을 분석하여 지역전문성, 협상력 등 4가지 핵심 역량을 정량화합니다.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-14 h-14 bg-amber-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 13l5.447 2.724A1 1 0 0021 21.382V11.618a1 1 0 00-.553-.894L15 7m0 13V7" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">커리어 로드맵</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                목표 직무에 맞춘 AI 추천 경력 개발 경로와 맞춤형 교육 정보를 제공합니다.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-7 h-7 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">인증서 발급</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                AI 분석 기반의 공신력 있는 해외사업 전문가 경력 인증서를 발급받으세요.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              세 단계로 완성하는 경력 인증
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              간편한 3단계로 당신의 해외사업 경력을 인증받고 글로벌 커리어를 확장하세요
            </p>
          </div>

          <div className="flex flex-col md:flex-row items-start justify-center gap-8 max-w-5xl mx-auto">
            {[
              {
                step: '01',
                title: '경력 등록',
                desc: '해외사업 경력과 성과를 상세하게 입력하고 증빙 서류를 업로드하세요.',
                color: 'bg-blue-100 text-blue-600',
              },
              {
                step: '02',
                title: 'AI 분석',
                desc: 'AI가 등록된 경력을 다각도로 분석하여 역량 점수와 인사이트를 제공합니다.',
                color: 'bg-emerald-100 text-emerald-600',
              },
              {
                step: '03',
                title: '인증서 발급',
                desc: '분석 결과를 바탕으로 공신력 있는 해외사업 전문가 경력 인증서를 발급받으세요.',
                color: 'bg-purple-100 text-purple-600',
              },
            ].map((item, index) => (
              <div key={index} className="flex-1 text-center">
                <div className={`w-16 h-16 ${item.color} rounded-2xl flex items-center justify-center text-2xl font-bold mx-auto mb-6`}>
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed max-w-xs mx-auto">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Partner Logos */}
      <section className="py-16 bg-gray-50 border-y border-gray-100">
        <div className="container mx-auto px-4">
          <p className="text-center text-sm text-gray-400 mb-8 uppercase tracking-wider font-medium">
            파트너 기관
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {['KOTRA', '무역협회', '한국수출입은행', '산업통상자원부', '중소벤처기업부'].map((name) => (
              <div key={name} className="flex items-center justify-center">
                <div className="w-32 h-12 bg-white rounded-lg border border-gray-200 flex items-center justify-center px-4">
                  <span className="text-sm font-bold text-gray-400">{name}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-indigo-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-0 left-1/4 w-64 h-64 bg-blue-200 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-indigo-200 rounded-full blur-3xl"></div>
        </div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            지금 바로 경력을 인증받으세요
          </h2>
          <p className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
            3분만에 경력 등록하고 AI 역량 분석 리포트를 받아보세요. 무료로 시작할 수 있습니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/signup"
              className="px-8 py-4 bg-white text-blue-700 rounded-xl font-bold text-lg hover:bg-gray-100 transition-all shadow-xl hover:shadow-2xl"
            >
              무료로 시작하기
            </Link>
            <Link
              href="/career/register"
              className="px-8 py-4 border-2 border-white/30 text-white rounded-xl font-bold text-lg hover:bg-white/10 transition-all"
            >
              경력 등록하기
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  )
}
