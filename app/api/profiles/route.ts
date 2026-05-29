import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'

export const dynamic = 'force-dynamic'

// 해외사업 전문가 프로필 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (!profile) {
      return NextResponse.json({ error: '프로필을 찾을 수 없습니다.' }, { status: 404 })
    }

    return NextResponse.json({ data: profile })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 해외사업 전문가 프로필 수정
export async function PUT(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      name,
      phone,
      birth_date,
      gender,
      address,
      education_level,
      company_name,
      business_number,
      company_address,
      representative_name,
      company_size,
      nationality,
      linkedin_url,
      portfolio_url,
      available_for_consulting,
      preferred_regions,
      preferred_industries
    } = body

    const updateData: Record<string, any> = {}

    if (name !== undefined) updateData.name = name
    if (phone !== undefined) updateData.phone = phone
    if (birth_date !== undefined) updateData.birth_date = birth_date
    if (gender !== undefined) updateData.gender = gender
    if (address !== undefined) updateData.address = address
    if (education_level !== undefined) updateData.education_level = education_level
    if (company_name !== undefined) updateData.company_name = company_name
    if (business_number !== undefined) updateData.business_number = business_number
    if (company_address !== undefined) updateData.company_address = company_address
    if (representative_name !== undefined) updateData.representative_name = representative_name
    if (company_size !== undefined) updateData.company_size = company_size
    if (nationality !== undefined) updateData.nationality = nationality
    if (linkedin_url !== undefined) updateData.linkedin_url = linkedin_url
    if (portfolio_url !== undefined) updateData.portfolio_url = portfolio_url
    if (available_for_consulting !== undefined) updateData.available_for_consulting = available_for_consulting
    if (preferred_regions !== undefined) updateData.preferred_regions = preferred_regions
    if (preferred_industries !== undefined) updateData.preferred_industries = preferred_industries

    updateData.updated_at = new Date().toISOString()

    const { data: profile, error } = await supabase
      .from('user_profiles')
      .update(updateData)
      .eq('id', user.id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: profile, message: '프로필이 성공적으로 업데이트되었습니다.' })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
