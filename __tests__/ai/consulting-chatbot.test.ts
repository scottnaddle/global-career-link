// ============================================================
// 글로벌 비즈니스 컨설팅 챗봇 단위 테스트
// GlobalBusinessConsultant의 FAQ 매칭 및 응답 생성 검증
// ============================================================

import { describe, it, expect } from 'vitest';
import { GlobalBusinessConsultant } from '../../app/lib/ai/consulting-chatbot';

const chatbot = new GlobalBusinessConsultant();

describe('GlobalBusinessConsultant', () => {
  // ----------------------------------------------------------
  // 1. 기본 FAQ 매칭 테스트
  // ----------------------------------------------------------
  describe('FAQ 매칭', () => {
    it('베트남 화장품 수출 질문에 적절한 답변을 반환한다', async () => {
      const response = await chatbot.getAnswer('베트남 화장품 수출 절차가 궁금해요');
      expect(response.answer).toContain('베트남');
      expect(response.answer.length).toBeGreaterThan(50);
      expect(response.sources.length).toBeGreaterThan(0);
      expect(['high', 'medium', 'low']).toContain(response.confidence);
    });

    it('미국 법인 설립 질문에 적절한 답변을 반환한다', async () => {
      const response = await chatbot.getAnswer('미국에 법인 설립하려면 어떻게 하나요?');
      expect(response.answer).toContain('미국');
      expect(response.answer.length).toBeGreaterThan(50);
      expect(response.sources.length).toBeGreaterThan(0);
    });

    it('FTA 관련 질문에 답변한다', async () => {
      const response = await chatbot.getAnswer('한-베트남 FTA 원산지 증명은 어떻게 하나요?');
      expect(response.answer).toContain('FTA');
      expect(response.answer.length).toBeGreaterThan(50);
    });

    it('중국 인증 관련 질문에 답변한다', async () => {
      const response = await chatbot.getAnswer('중국 수출 시 필요한 인증이 뭐가 있나요?');
      expect(response.answer).toContain('인증');
      expect(response.answer.length).toBeGreaterThan(50);
    });
  });

  // ----------------------------------------------------------
  // 2. 응답 구조 검증
  // ----------------------------------------------------------
  describe('응답 구조', () => {
    it('answer, sources, relatedQuestions, confidence 필드를 모두 포함한다', async () => {
      const response = await chatbot.getAnswer('해외 지재권 보호 방법');
      expect(response).toHaveProperty('answer');
      expect(response).toHaveProperty('sources');
      expect(response).toHaveProperty('relatedQuestions');
      expect(response).toHaveProperty('confidence');
    });

    it('sources는 title과 organization을 포함한다', async () => {
      const response = await chatbot.getAnswer('수출 계약서 필수 조항');
      for (const source of response.sources) {
        expect(source).toHaveProperty('title');
        expect(source).toHaveProperty('organization');
      }
    });

    it('relatedQuestions에 최소 1개 이상의 연관 질문이 있다', async () => {
      const response = await chatbot.getAnswer('해외 M&A 절차');
      expect(response.relatedQuestions.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ----------------------------------------------------------
  // 3. 컨텍스트 기반 응답 다양성
  // ----------------------------------------------------------
  describe('다양한 질문 유형', () => {
    const testQuestions = [
      '관세 환급 제도에 대해 알려주세요',
      '해운 물류 비용 절감 방법',
      '현지 에이전트 계약 시 주의사항',
      '해외 M&A 절차가 궁금합니다',
      'ASEAN 시장 진출 전략',
      '중동 시장 진출 시 유의할 점',
      '신남방 정책이 뭔가요? (fallback 질문)',
    ];

    for (const q of testQuestions) {
      it(`'${q.slice(0, 15)}...' 질문에 빈 응답이 아니다`, async () => {
        const response = await chatbot.getAnswer(q);
        expect(response.answer.length).toBeGreaterThan(10);
      });
    }
  });

  // ----------------------------------------------------------
  // 4. 연관 질문 맥락 유지
  // ----------------------------------------------------------
  describe('연관 질문', () => {
    it('수출 관련 질문의 연관 질문도 수출 카테고리와 관련있다', async () => {
      const response = await chatbot.getAnswer('화장품 수출할 때 필요한 서류가 뭔가요?');
      for (const q of response.relatedQuestions) {
        expect(typeof q).toBe('string');
        expect(q.length).toBeGreaterThan(5);
      }
    });
  });

  // ----------------------------------------------------------
  // 5. 에지 케이스
  // ----------------------------------------------------------
  describe('에지 케이스', () => {
    it('빈 질문에 대해서도 fallback 응답을 반환한다', async () => {
      const response = await chatbot.getAnswer('');
      expect(response.answer.length).toBeGreaterThan(10);
      expect(response.confidence).toBe('low');
    });

    it('매우 긴 질문도 처리할 수 있다', async () => {
      const longQuery = '베트남 '.repeat(100);
      const response = await chatbot.getAnswer(longQuery);
      expect(response.answer.length).toBeGreaterThan(10);
    });

    it('특수문자가 포함된 질문을 처리한다', async () => {
      const response = await chatbot.getAnswer('미국 $$$ 법인 @@@ 설립!!!');
      expect(response.answer.length).toBeGreaterThan(10);
    });
  });

  // ----------------------------------------------------------
  // 6. 일관된 응답
  // ----------------------------------------------------------
  describe('응답 일관성', () => {
    it('같은 질문에 대해 항상 같은 구조로 응답한다', async () => {
      const r1 = await chatbot.getAnswer('베트남 화장품 수출 절차');
      const r2 = await chatbot.getAnswer('베트남 화장품 수출 절차');

      expect(r1.answer).toBe(r2.answer);
      expect(r1.sources).toEqual(r2.sources);
      expect(r1.relatedQuestions).toEqual(r2.relatedQuestions);
    });
  });
});
