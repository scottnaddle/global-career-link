import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { Database } from '@/types/supabase'
import crypto from 'crypto'
import { consultingChatbot } from '@/app/lib/ai'

export const dynamic = 'force-dynamic'

// AI 챗봇 질문 (AI 서비스 연동)
export async function POST(request: NextRequest) {
  const supabase = createRouteHandlerClient<Database>({ cookies })

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const { query, session_id } = body

    if (!query) {
      return NextResponse.json({ error: '질문 내용은 필수 입력 항목입니다.' }, { status: 400 })
    }

    const sessionId = session_id || crypto.randomUUID()

    // AI 컨설팅 챗봇 서비스를 사용한 응답 생성
    const chatbotResponse = await consultingChatbot.getAnswer(query, user.id)
    
    const response = {
      content: chatbotResponse.answer,
      sources: chatbotResponse.sources.map((s) => ({
        title: s.title,
        url: s.url || '',
        organization: s.organization
      })),
      tokens_used: 0
    }

    // 대화 로그 저장
    const { data: conversation, error: logError } = await (supabase as any)
      .from('chatbot_conversations')
      .insert({
        user_id: user.id,
        session_id: sessionId,
        query,
        response: response.content,
        sources: response.sources || [],
        tokens_used: response.tokens_used || 0
      })
      .select()
      .single()

    if (logError) {
      console.error('챗봇 대화 로그 저장 실패:', logError)
    }

    return NextResponse.json({
      data: {
        session_id: sessionId,
        response: response.content,
        sources: response.sources,
        conversation_id: conversation?.id || null,
        related_questions: chatbotResponse.relatedQuestions,
        confidence: chatbotResponse.confidence
      }
    })
  } catch (error) {
    return NextResponse.json({ error: '서버 내부 오류가 발생했습니다.' }, { status: 500 })
  }
}
