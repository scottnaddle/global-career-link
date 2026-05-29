// ============================================================
// AI 서비스 팩토리 (index.ts)
// 3가지 AI 서비스를 통합하여 제공하는 Factory 패턴 구현
// ============================================================

import { CompetencyKeywordExtractor } from './competency-extractor';
import { CareerPathRecommender } from './career-recommender';
import { GlobalBusinessConsultant } from './consulting-chatbot';
import {
  CompetencyExtractor,
  CareerRecommender,
  ConsultingChatbot,
  AIServiceCollection,
} from './types';

/**
 * AI 서비스 팩토리
 * 역량 추출기, 경력 추천기, 컨설팅 챗봇의 싱글톤 인스턴스를 생성 및 제공한다.
 */
export class AIServiceFactory {
  private static instance: AIServiceFactory;
  private _competency: CompetencyExtractor;
  private _career: CareerRecommender;
  private _chatbot: ConsultingChatbot;

  private constructor() {
    this._competency = new CompetencyKeywordExtractor();
    this._career = new CareerPathRecommender();
    this._chatbot = new GlobalBusinessConsultant();
  }

  /**
   * 싱글톤 인스턴스 반환
   */
  static getInstance(): AIServiceFactory {
    if (!AIServiceFactory.instance) {
      AIServiceFactory.instance = new AIServiceFactory();
    }
    return AIServiceFactory.instance;
  }

  /**
   * 역량 키워드 추출 서비스 반환
   */
  get competency(): CompetencyExtractor {
    return this._competency;
  }

  /**
   * 경력 개발 로드맵 추천 서비스 반환
   */
  get career(): CareerRecommender {
    return this._career;
  }

  /**
   * 글로벌 비즈니스 컨설팅 챗봇 서비스 반환
   */
  get chatbot(): ConsultingChatbot {
    return this._chatbot;
  }

  /**
   * 모든 AI 서비스를 한 번에 반환
   */
  getAllServices(): AIServiceCollection {
    return {
      competency: this._competency,
      career: this._career,
      chatbot: this._chatbot,
    };
  }

  /**
   * 의존성 주입을 위한 테스트 환경 설정
   * (테스트 시 mock 서비스 주입 가능)
   */
  static createWithDependencies(
    competency: CompetencyExtractor,
    career: CareerRecommender,
    chatbot: ConsultingChatbot
  ): AIServiceCollection {
    return {
      competency,
      career,
      chatbot,
    };
  }
}

// ============================================================
// 편의를 위한 기본 인스턴스 export
// ============================================================

/** 기본 AI 서비스 팩토리 인스턴스 */
export const aiFactory = AIServiceFactory.getInstance();

/** 바로 사용 가능한 역량 추출기 */
export const competencyExtractor = aiFactory.competency;

/** 바로 사용 가능한 경력 추천기 */
export const careerRecommender = aiFactory.career;

/** 바로 사용 가능한 컨설팅 챗봇 */
export { consultingChatbot } from './consulting-chatbot';

// ============================================================
// 타입 re-export (편의 제공)
// ============================================================

export type {
  CompetencyExtractionResult,
  CompetencyExtractOptions,
  RegionalCompetency,
  IndustrialCompetency,
  FunctionalCompetency,
  SoftSkillCompetency,
  CareerRecommendation,
  GapAnalysis,
  RecommendedEducation,
  RecommendedCertification,
  RecommendedExperience,
  ChatbotResponse,
  SourceInfo,
  FAQEntry,
  CompetencyExtractor,
  CareerRecommender,
  ConsultingChatbot,
  AIServiceCollection,
  AIServiceError,
} from './types';
