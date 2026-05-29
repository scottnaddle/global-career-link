import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'

export const dynamic = 'force-dynamic'

// 인증서 진위 확인
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { searchParams } = new URL(request.url)
    const certificate_number = searchParams.get('certificate_number')

    if (!certificate_number) {
      return NextResponse.json({ error: '인증번호는 필수 입력 항목입니다.' }, { status: 400 })
    }

    // 인증서 조회
    const { data: certificate, error } = await (supabase as any)
      .from('certificates')
      .select(`
        *,
        user_profiles!inner (
          name,
          nationality,
          company_name
        )
      `)
      .eq('certificate_number', certificate_number)
      .single()

    if (error) {
      return NextResponse.json({ error: '인증서를 찾을 수 없습니다. 인증번호를 다시 확인해주세요.' }, { status: 404 })
    }

    // 폐기 여부 확인
    if (certificate.is_revoked) {
      return NextResponse.json({
        data: {
          is_valid: false,
          is_revoked: true,
          revoked_at: certificate.revoked_at,
          message: '이 인증서는 폐기되었습니다.'
        }
      })
    }

    // 사용자 정보와 함께 유효한 인증서 정보 반환
    return NextResponse.json({
      data: {
        is_valid: true,
        certificate_number: certificate.certificate_number,
        certificate_type: certificate.certificate_type,
        purpose: certificate.purpose,
        issued_at: certificate.issued_at,
        holder_name: certificate.user_profiles?.name,
        holder_nationality: certificate.user_profiles?.nationality,
        holder_company: certificate.user_profiles?.company_name,
        message: '유효한 인증서입니다.'
      }
    })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
