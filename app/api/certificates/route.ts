import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

// 인증서 목록 조회
export async function GET(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const { data: certificates, error } = await (supabase as any)
      .from('certificates')
      .select('*')
      .eq('user_id', user.id)
      .order('issued_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ data: certificates || [] })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 새 인증서 발급 (QR코드 및 검증 URL 포함)
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const {
      certificate_type,
      purpose,
      career_ids
    } = body

    if (!certificate_type) {
      return NextResponse.json({ error: '인증서 유형은 필수 입력 항목입니다.' }, { status: 400 })
    }

    if (!['total', 'partial', 'english'].includes(certificate_type)) {
      return NextResponse.json({ error: '유효하지 않은 인증서 유형입니다.' }, { status: 400 })
    }

    if (!career_ids || !Array.isArray(career_ids) || career_ids.length === 0) {
      return NextResponse.json({ error: '최소 1개 이상의 경력을 선택해야 합니다.' }, { status: 400 })
    }

    // 고유 인증번호 생성 (8자리 영문+숫자)
    const certificateNumber = generateCertificateNumber()

    // 검증 URL 생성
    const verificationUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'https://gcl.sw.or.kr'}/verify/${certificateNumber}`

    // QR코드 데이터 (현재는 URL 문자열 저장, 추후 QR 이미지 생성)
    const qrCode = verificationUrl

    // 인증서 저장
    const { data: certificate, error } = await (supabase as any)
      .from('certificates')
      .insert({
        user_id: user.id,
        certificate_type,
        purpose: purpose || null,
        career_ids,
        certificate_number: certificateNumber,
        qr_code: qrCode,
        verification_url: verificationUrl,
        issued_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      data: certificate,
      message: '인증서가 성공적으로 발급되었습니다.'
    }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}

// 고유 인증번호 생성
function generateCertificateNumber(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  const bytes = crypto.randomBytes(8)
  for (let i = 0; i < 8; i++) {
    result += chars[bytes[i] % chars.length]
  }
  // 형식: GCL-XXXXXXXX
  return `GCL-${result}`
}
