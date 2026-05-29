import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'

export const dynamic = 'force-dynamic'

// 교육 이수 목록 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const institution = searchParams.get('institution')

    let query = (supabase as any)
      .from('educations')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (institution) {
      query = query.eq('institution_name', institution)
    }

    const { data: educations, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: educations || [] })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 새 교육 이수 등록
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      institution_name,
      program_name,
      program_type,
      start_date,
      end_date,
      duration_hours,
      completion_status,
      certificate_file_path,
      description
    } = body

    if (!institution_name) {
      return NextResponse.json({ error: '교육 기관명은 필수 입력 항목입니다.' }, { status: 400 })
    }
    if (!program_name) {
      return NextResponse.json({ error: '프로그램명은 필수 입력 항목입니다.' }, { status: 400 })
    }
    if (!program_type) {
      return NextResponse.json({ error: '프로그램 유형은 필수 입력 항목입니다.' }, { status: 400 })
    }

    const validProgramTypes = [
      'degree',
      'certificate_course',
      'professional_training',
      'language_course',
      'workshop',
      'seminar',
      'online_course'
    ]
    if (!validProgramTypes.includes(program_type)) {
      return NextResponse.json({ error: '유효하지 않은 프로그램 유형입니다.' }, { status: 400 })
    }

    const { data: education, error } = await (supabase as any)
      .from('educations')
      .insert({
        user_id: user.id,
        institution_name,
        program_name,
        program_type,
        start_date: start_date || null,
        end_date: end_date || null,
        duration_hours: duration_hours || null,
        completion_status: completion_status || 'completed',
        certificate_file_path: certificate_file_path || null,
        description: description || null
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      data: education,
      message: '교육 이수 내역이 성공적으로 등록되었습니다.'
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
