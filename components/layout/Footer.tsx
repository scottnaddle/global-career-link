import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">GCL</span>
              </div>
              <div>
                <h4 className="text-lg font-semibold">Global Career Link</h4>
                <p className="text-sm text-gray-400">해외사업 전문가 경력 인증</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed max-w-md">
              AI 기반 경력 분석과 인증으로 해외사업 전문가의 역량을 
              객관적으로 증명하고, 글로벌 커리어 성장을 지원합니다.
            </p>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-4">서비스</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/career/register" className="hover:text-white transition-colors">경력 등록</Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-white transition-colors">역량 분석</Link>
              </li>
              <li>
                <Link href="/career/roadmap" className="hover:text-white transition-colors">커리어 로드맵</Link>
              </li>
              <li>
                <Link href="/career/certificate" className="hover:text-white transition-colors">인증서 발급</Link>
              </li>
              <li>
                <Link href="/consulting" className="hover:text-white transition-colors">AI 컨설팅</Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-gray-300 mb-4">고객지원</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/help/faq" className="hover:text-white transition-colors">자주 묻는 질문</Link>
              </li>
              <li>
                <Link href="/help/guide" className="hover:text-white transition-colors">이용 가이드</Link>
              </li>
              <li>
                <Link href="/help/contact" className="hover:text-white transition-colors">문의하기</Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">개인정보처리방침</Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">이용약관</Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Contact Info */}
        <div className="border-t border-gray-800 mt-8 pt-8 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500">
          <div>
            <span className="text-gray-400">대표전화</span> 02-1234-5678
          </div>
          <div>
            <span className="text-gray-400">이메일</span> support@globalcareerlink.kr
          </div>
          <div>
            <span className="text-gray-400">주소</span> 서울특별시 강남구 테헤란로 123
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-gray-800 mt-6 pt-6">
          <p className="text-center text-gray-500 text-xs">
            &copy; {new Date().getFullYear()} Global Career Link. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
