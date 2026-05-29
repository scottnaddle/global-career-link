import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'

export const dynamic = 'force-dynamic'

// 어학 능력 목록 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { data: languages, error } = await (supabase as any)
      .from('language_skills')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: languages || [] })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 새 어학 능력 등록
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      language,
      test_name,
      score,
      grade,
      acquisition_date,
      certificate_file_path,
      is_native
    } = body

    if (!language) {
      return NextResponse.json({ error: '언어는 필수 입력 항목입니다.' }, { status: 400 })
    }

    if (!is_native && !test_name) {
      return NextResponse.json({ error: '시험명은 필수 입력 항목입니다.' }, { status: 400 })
    }

    const { data: skill, error } = await (supabase as any)
      .from('language_skills')
      .insert({
        user_id: user.id,
        language,
        test_name: test_name || '',
        score: score || null,
        grade: grade || null,
        acquisition_date: acquisition_date || null,
        certificate_file_path: certificate_file_path || null,
        is_native: is_native || false
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: skill, message: '어학 능력이 성공적으로 등록되었습니다.' }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
