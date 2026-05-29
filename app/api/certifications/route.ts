import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'

export const dynamic = 'force-dynamic'

// 자격증 목록 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')

    let query = (supabase as any)
      .from('certifications')
      .select('*')
      .eq('user_id', user.id)
      .order('acquisition_date', { ascending: false })

    if (category) {
      query = query.eq('category', category)
    }

    const { data: certifications, error } = await query

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: certifications || [] })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 새 자격증 등록
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      issuing_organization,
      category,
      certificate_number,
      acquisition_date,
      expiry_date,
      certificate_file_path,
      status
    } = body

    // 필수 필드 검증
    if (!name) {
      return NextResponse.json({ error: '자격증명은 필수 입력 항목입니다.' }, { status: 400 })
    }
    if (!issuing_organization) {
      return NextResponse.json({ error: '발급 기관은 필수 입력 항목입니다.' }, { status: 400 })
    }
    if (!category) {
      return NextResponse.json({ error: '자격증 분류는 필수 입력 항목입니다.' }, { status: 400 })
    }
    if (!acquisition_date) {
      return NextResponse.json({ error: '취득일자는 필수 입력 항목입니다.' }, { status: 400 })
    }

    // 유효한 카테고리 검증
    const validCategories = [
      'trade_practice',
      'global_business',
      'project_management',
      'language',
      'legal_compliance',
      'industry_specific',
      'finance_tax',
      'other'
    ]
    if (!validCategories.includes(category)) {
      return NextResponse.json({ error: '유효하지 않은 자격증 분류입니다.' }, { status: 400 })
    }

    const { data: certification, error } = await (supabase as any)
      .from('certifications')
      .insert({
        user_id: user.id,
        name,
        issuing_organization,
        category,
        certificate_number: certificate_number || null,
        acquisition_date,
        expiry_date: expiry_date || null,
        certificate_file_path: certificate_file_path || null,
        status: status || 'active'
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      data: certification,
      message: '자격증이 성공적으로 등록되었습니다.'
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
