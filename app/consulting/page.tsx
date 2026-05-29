'use client'

import { useState, useRef, useEffect } from 'react'
import { SidebarLayout } from '@/components/layout/Layout'
import { GlobalCareerSidebar } from '@/components/layout/Sidebar'

interface Message {
  id: string
  role: 'user' | 'ai'
  content: string
  sources?: { title: string; url: string }[]
  timestamp: Date
}

const quickQuestions = [
  '베트남 화장품 수출 인증 절차는?',
  '미국 법인 설립 절차가 궁금해요',
  '해외사업 PM으로 필요한 자격증은?',
  '중동 시장 진출 시 유의사항',
  'FTA 활용한 관세 절감 방법',
]

const initialMessages: Message[] = [
  {
    id: 'welcome',
    role: 'ai',
    content: '안녕하세요! Global Career Link AI 컨설턴트입니다. 해외사업 경력 인증, 진출 전략, 커리어 개발에 관한 질문에 답변해드립니다. 무엇을 도와드릴까요?',
    timestamp: new Date(),
    sources: [
      { title: 'Global Career Link 이용 가이드', url: '/help/guide' },
    ],
  },
]

export default function ConsultingPage() {
  const [messages, setMessages] = useState<Message[]>(initialMessages)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = async (text: string) => {
    if (!text.trim()) return

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsTyping(true)

    try {
      // API 호출로 AI 응답 받기
      const res = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: text }),
      })

      if (!res.ok) {
        throw new Error(`API 오류: ${res.status}`)
      }

      const json = await res.json()
      const responseData = json.data

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        content: responseData.response,
        sources: responseData.sources || [],
        timestamp: new Date(),
      }

      setIsTyping(false)
      setMessages((prev) => [...prev, aiMsg])
    } catch (err) {
      console.error('AI 챗봇 API 호출 실패:', err)

      // Fallback 응답 (API 실패 시)
      const fallbackMsg: Message = {
        id: `ai-${Date.now()}`,
        role: 'ai',
        content: '죄송합니다. 일시적인 오류가 발생했습니다. 잠시 후 다시 시도해주세요.',
        sources: [],
        timestamp: new Date(),
      }

      setIsTyping(false)
      setMessages((prev) => [...prev, fallbackMsg])
    }
  }

  return (
    <SidebarLayout
      sidebar={<GlobalCareerSidebar />}
      title="AI 컨설팅"
      description="AI 컨설턴트에게 해외사업에 관한 모든 것을 물어보세요"
      breadcrumbs={[
        { label: '홈', href: '/' },
        { label: 'AI 컨설팅' }
      ]}
    >
      <div className="flex flex-col h-[calc(100vh-280px)] min-h-[500px]">
        {/* Quick Questions */}
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2 font-medium">빠른 질문</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((q, i) => (
              <button
                key={i}
                onClick={() => handleSend(q)}
                className="px-3 py-1.5 text-xs text-blue-600 bg-blue-50 border border-blue-200 rounded-full hover:bg-blue-100 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto space-y-4 mb-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${msg.role === 'user' ? 'order-1' : 'order-1'}`}>
                <div
                  className={`p-4 rounded-2xl ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-md'
                      : 'bg-white text-gray-900 border border-gray-200 rounded-bl-md shadow-sm'
                  }`}
                >
                  {msg.role === 'ai' ? (
                    <div className="text-sm leading-relaxed whitespace-pre-line">
                      {msg.content}
                    </div>
                  ) : (
                    <p className="text-sm">{msg.content}</p>
                  )}
                </div>

                {/* Sources */}
                {msg.role === 'ai' && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {msg.sources.map((source, i) => (
                      <a
                        key={i}
                        href={source.url}
                        className="inline-flex items-center text-xs text-blue-600 hover:text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full"
                      >
                        <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                        </svg>
                        {source.title}
                      </a>
                    ))}
                  </div>
                )}

                <div className={`text-xs text-gray-400 mt-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
                  {msg.timestamp.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md p-4 shadow-sm">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-2xl p-2 shadow-sm">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend(input)
              }
            }}
            placeholder="질문을 입력하세요..."
            className="flex-1 px-4 py-2 text-sm outline-none bg-transparent"
          />
          <button
            onClick={() => handleSend(input)}
            disabled={!input.trim() || isTyping}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </SidebarLayout>
  )
}
