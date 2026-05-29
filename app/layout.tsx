import { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  metadataBase: new URL('https://career.sw.or.kr'),
  title: {
    default: 'Global Career Link | 해외사업 전문가 경력 인증',
    template: '%s | Global Career Link'
  },
  description: '해외사업 전문가의 경력을 AI로 분석하고 인증하는 글로벌 경력 관리 플랫폼입니다. 경력 등록, AI 역량 분석, 인증서 발급 서비스를 제공합니다.',
  keywords: ['해외사업', '전문가', '경력관리', '경력인증', '글로벌', '수출', '해외진출', 'AI 역량분석', '경력확인'],
  authors: [{ name: 'Global Career Link' }],
  creator: 'Global Career Link',
  publisher: 'Global Career Link',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    url: 'https://career.sw.or.kr',
    siteName: 'Global Career Link',
    title: 'Global Career Link | 해외사업 전문가 경력 인증',
    description: '해외사업 전문가의 경력을 AI로 분석하고 인증하는 글로벌 경력 관리 플랫폼입니다.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Global Career Link | 해외사업 전문가 경력 인증',
    description: '해외사업 전문가의 경력을 AI로 분석하고 인증하는 글로벌 경력 관리 플랫폼입니다.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
    other: {
      'naver-site-verification': 'your-naver-verification-code',
    },
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className={inter.className}>
        {children}
      </body>
    </html>
  )
}
