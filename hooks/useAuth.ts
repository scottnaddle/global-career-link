import { useEffect, useState } from 'react'
import { createSupabaseClient } from '@/lib/supabase-client'
import { User } from '@supabase/supabase-js'
import { Database } from '@/types/supabase'

type UserProfile = Database['public']['Tables']['user_profiles']['Row']

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const supabase = createSupabaseClient()

  // 데모 모드 확인 (localStorage)
  useEffect(() => {
    try {
      const demoData = localStorage.getItem('gcl_demo_mode')
      if (demoData) {
        const parsed = JSON.parse(demoData)
        setUser(parsed.user)
        setProfile(parsed.profile)
        setIsDemoMode(true)
        setLoading(false)
      }
    } catch {
      // 데모 데이터 오류 시 무시
    }
  }, [])

  // Supabase 클라이언트가 없으면 (데모 모드거나 Supabase 미설정)
  if (!supabase) {
    return {
      user,
      profile,
      loading,
      isDemoMode: !!user,
      signUp: async () => { throw new Error('Supabase not configured') },
      signIn: async () => { throw new Error('Supabase not configured') },
      signOut: async () => {
        localStorage.removeItem('gcl_demo_mode')
        setUser(null)
        setProfile(null)
      },
      resetPassword: async () => { throw new Error('Supabase not configured') },
      updatePassword: async () => { throw new Error('Supabase not configured') },
      updateProfile: async (updates: Partial<UserProfile>) => {
        setProfile(prev => prev ? { ...prev, ...updates } : null)
        return { ...profile, ...updates } as UserProfile
      }
    }
  }

  useEffect(() => {
    // 현재 세션 확인
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      setUser(session?.user ?? null)
      
      if (session?.user) {
        // 사용자 프로필 가져오기
        const { data: profileData } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()
        
        setProfile(profileData)
      }
      
      setLoading(false)
    }

    getSession()

    // 인증 상태 변경 감지
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setUser(session?.user ?? null)
        
        if (session?.user) {
          const { data: profileData } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', session.user.id)
            .single()
          
          setProfile(profileData)
        } else {
          setProfile(null)
        }
        
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [supabase])

  // 회원가입
  const signUp = async (email: string, password: string, userData: {
    name: string
    user_type: 'individual' | 'corporate'
    phone?: string
    nationality?: string
  }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: userData
      }
    })

    if (error) throw error

    // 사용자 프로필 생성
    if (data.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: data.user.id,
          name: userData.name,
          user_type: userData.user_type,
          phone: userData.phone || null,
          nationality: userData.nationality || null
        })

      if (profileError) throw profileError
    }

    return data
  }

  // 로그인
  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) throw error
    return data
  }

  // 로그아웃
  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }

  // 비밀번호 재설정
  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })

    if (error) throw error
  }

  // 비밀번호 업데이트
  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) throw error
  }

  // 프로필 업데이트
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) throw new Error('No user logged in')

    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('id', user.id)
      .select()
      .single()

    if (error) throw error
    
    setProfile(data)
    return data
  }

  return {
    user,
    profile,
    loading,
    isDemoMode,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    updateProfile
  }
}