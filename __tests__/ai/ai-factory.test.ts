// ============================================================
// AI 서비스 팩토리 단위 테스트
// AIServiceFactory의 싱글톤 및 DI 기능 검증
// ============================================================

import { describe, it, expect } from 'vitest';
import { AIServiceFactory, aiFactory } from '../../app/lib/ai';

describe('AIServiceFactory', () => {
  // ----------------------------------------------------------
  // 1. 싱글톤 패턴
  // ----------------------------------------------------------
  describe('싱글톤 패턴', () => {
    it('getInstance()가 항상 같은 인스턴스를 반환한다', () => {
      const instance1 = AIServiceFactory.getInstance();
      const instance2 = AIServiceFactory.getInstance();
      expect(instance1).toBe(instance2);
    });

    it('aiFactory가 AIServiceFactory의 인스턴스다', () => {
      expect(aiFactory).toBeInstanceOf(AIServiceFactory);
    });
  });

  // ----------------------------------------------------------
  // 2. 서비스 제공
  // ----------------------------------------------------------
  describe('서비스 제공', () => {
    it('competency 서비스를 반환한다', () => {
      const competency = aiFactory.competency;
      expect(competency).toBeDefined();
      expect(typeof competency.analyzeCompetency).toBe('function');
    });

    it('career 서비스를 반환한다', () => {
      const career = aiFactory.career;
      expect(career).toBeDefined();
      expect(typeof career.recommendCareerPath).toBe('function');
    });

    it('chatbot 서비스를 반환한다', () => {
      const chatbot = aiFactory.chatbot;
      expect(chatbot).toBeDefined();
      expect(typeof chatbot.getAnswer).toBe('function');
    });
  });

  // ----------------------------------------------------------
  // 3. getAllServices
  // ----------------------------------------------------------
  describe('getAllServices()', () => {
    it('3가지 서비스를 모두 포함한 객체를 반환한다', () => {
      const services = aiFactory.getAllServices();
      expect(services).toHaveProperty('competency');
      expect(services).toHaveProperty('career');
      expect(services).toHaveProperty('chatbot');
    });

    it('반환된 서비스들이 정상 동작한다', () => {
      const services = aiFactory.getAllServices();

      const competencyResult = services.competency.analyzeCompetency('베트남 시장 개척');
      expect(competencyResult.regional.length).toBeGreaterThan(0);

      const careerResult = services.career.recommendCareerPath(competencyResult);
      expect(careerResult.currentScore).toBeGreaterThanOrEqual(0);

      // chatbot은 async이므로 호출만 확인
      expect(typeof services.chatbot.getAnswer).toBe('function');
    });
  });

  // ----------------------------------------------------------
  // 4. 의존성 주입 (DI)
  // ----------------------------------------------------------
  describe('createWithDependencies (DI)', () => {
    it('Mock 서비스를 주입할 수 있다', () => {
      const mockCompetency = {
        analyzeCompetency: () => ({
          regional: [], industrial: [], functional: [],
          softSkills: [], rawKeywords: [], summary: 'mock',
        }),
      };
      const mockCareer = {
        recommendCareerPath: () => ({
          targetRole: 'mock', currentScore: 50, gapAnalysis: [],
          recommendedEducations: [], recommendedCertifications: [],
          recommendedExperiences: [], overallRoadmap: 'mock',
        }),
      };
      const mockChatbot = {
        getAnswer: async () => ({
          answer: 'mock', sources: [], relatedQuestions: [], confidence: 'high' as const,
        }),
      };

      const services = AIServiceFactory.createWithDependencies(
        mockCompetency, mockCareer, mockChatbot
      );

      const cr = services.competency.analyzeCompetency('test');
      expect(cr.summary).toBe('mock');
    });
  });
});
