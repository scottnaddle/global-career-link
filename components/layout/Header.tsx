'use client'

import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { useRouter, usePathname } from 'next/navigation'
import { useState, useRef, useEffect } from 'react'

export default function Header() {
  const { user, profile, isDemoMode, signOut } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLLIElement>(null)

  // 외부 클릭 시 드롭다운 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSignOut = async () => {
    try {
      await signOut()
      router.push('/')
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  const navItems = [
    { label: '홈', href: '/' },
    { label: '경력 관리', href: '/career/manage' },
    { label: '경력 인증서', href: '/career/certificate' },
    { label: '역량 분석', href: '/career/roadmap' },
    { label: '취업정보', href: '/news' },
    { label: '고객센터', href: '/help' },
  ]

  // 프로필 드롭다운 메뉴
  const profileSubItems = [
    { label: '프로필 편집', href: '/profile' },
    { label: '어학 능력', href: '/profile/languages' },
    { label: '자격증 관리', href: '/profile/certifications' },
    { label: '교육 이수', href: '/profile/educations' },
  ]

  const isActive = (href: string) => pathname === href
  const isProfileActive = pathname.startsWith('/profile')

  return (
    <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">GCL</span>
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold text-blue-700 leading-tight">Global Career Link</span>
                <span className="text-xs text-gray-500 leading-tight">해외사업 전문가 경력 인증</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex">
            <ul className="flex space-x-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {/* 내 프로필 드롭다운 */}
              {user && (
                <li className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className={`px-3 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1 ${
                      isProfileActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    <span>내 프로필</span>
                    <svg
                      className={`w-4 h-4 transition-transform ${profileDropdownOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                      {profileSubItems.map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setProfileDropdownOpen(false)}
                          className={`block px-4 py-2 text-sm ${
                            pathname === item.href
                              ? 'bg-blue-50 text-blue-700 font-medium'
                              : 'text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              )}
            </ul>
          </nav>

          {/* User Section */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="hidden sm:flex items-center space-x-3">
                {isDemoMode && (
                  <span className="px-2 py-0.5 text-xs font-bold text-amber-700 bg-amber-100 rounded-full border border-amber-200">
                    DEMO
                  </span>
                )}
                <span className="text-sm text-gray-600">
                  {profile?.name || user.email}님
                </span>
                <Link
                  href="/dashboard"
                  className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-md hover:bg-blue-100 transition-colors"
                >
                  대시보드
                </Link>
                <button
                  onClick={handleSignOut}
                  className="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
                >
                  로그아웃
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center space-x-2">
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                >
                  로그인
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
                >
                  회원가입
                </Link>
                <span className="text-gray-300">|</span>
                <Link
                  href="/demo-login"
                  className="px-4 py-2 text-sm font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-md hover:bg-amber-100 transition-colors"
                >
                  🚀 데모 로그인
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 text-gray-500 hover:text-gray-700 rounded-md"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-gray-200 py-3">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block px-3 py-2 text-sm font-medium rounded-md ${
                      isActive(item.href)
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {user && (
                <>
                  <li className="border-t border-gray-100 pt-2 mt-2">
                    <p className="px-3 py-1 text-xs font-semibold text-gray-500 uppercase">내 프로필</p>
                  </li>
                  {profileSubItems.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`block px-3 py-2 text-sm font-medium rounded-md ${
                          pathname === item.href
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </>
              )}
              {user ? (
                <>
                  <li className="border-t border-gray-100 pt-2 mt-2">
                    <Link
                      href="/dashboard"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-md"
                    >
                      대시보드
                    </Link>
                  </li>
                  <li>
                    <button
                      onClick={() => { handleSignOut(); setMobileOpen(false); }}
                      className="block w-full text-left px-3 py-2 text-sm font-medium text-gray-600 rounded-md hover:bg-gray-50"
                    >
                      로그아웃
                    </button>
                  </li>
                </>
              ) : (
                <>
                  <li className="border-t border-gray-100 pt-2 mt-2">
                    <Link
                      href="/auth/login"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50"
                    >
                      로그인
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/auth/signup"
                      onClick={() => setMobileOpen(false)}
                      className="block px-3 py-2 text-sm font-medium text-white bg-blue-600 rounded-md"
                    >
                      회원가입
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>
        )}
      </div>
    </header>
  )
}
