// ============================================================
// Global Career Link — AI 서비스 공통 타입 정의
// 해외사업 전문가 경력 인증 서비스의 AI 레이어 타입 모음
// ============================================================

// -----------------------------------------------------------
// 1. 역량 키워드 추출 관련 타입
// -----------------------------------------------------------

/** 지역별 역량 추출 결과 */
export interface RegionalCompetency {
  /** 지역 이름 (예: 동남아, 베트남, 북미) */
  region: string;
  /** 해당 지역 관련 추출 키워드 목록 */
  keywords: string[];
  /** 신뢰도 점수 (0 ~ 1) */
  confidence: number;
}

/** 산업별 역량 추출 결과 */
export interface IndustrialCompetency {
  /** 산업 이름 (예: IT, 배터리, 반도체) */
  industry: string;
  /** 해당 산업 관련 추출 키워드 목록 */
  keywords: string[];
  /** 신뢰도 점수 (0 ~ 1) */
  confidence: number;
}

/** 직무 기능별 역량 추출 결과 */
export interface FunctionalCompetency {
  /** 직무 역량 이름 (예: 시장조사, 계약협상) */
  skill: string;
  /** 해당 직무 역량 관련 추출 키워드 목록 */
  keywords: string[];
  /** 신뢰도 점수 (0 ~ 1) */
  confidence: number;
}

/** 소프트 스킬 추출 결과 */
export interface SoftSkillCompetency {
  /** 소프트 스킬 이름 (예: 크로스컬쳐커뮤니케이션) */
  skill: string;
  /** 신뢰도 점수 (0 ~ 1) */
  confidence: number;
}

/** 역량 키워드 추출 최종 결과 */
export interface CompetencyExtractionResult {
  /** 지역별 역량 목록 */
  regional: RegionalCompetency[];
  /** 산업별 역량 목록 */
  industrial: IndustrialCompetency[];
  /** 직무 기능별 역량 목록 */
  functional: FunctionalCompetency[];
  /** 소프트 스킬 목록 */
  softSkills: SoftSkillCompetency[];
  /** 원본 텍스트에서 추출된 모든 원시 키워드 */
  rawKeywords: string[];
  /** 종합 요약 문장 */
  summary: string;
}

/** 역량 추출 옵션 */
export interface CompetencyExtractOptions {
  /** 텍스트 언어 (기본값: 'ko') */
  language?: string;
}

// -----------------------------------------------------------
// 2. 경력 개발 로드맵 추천 관련 타입
// -----------------------------------------------------------

/** 역량 갭 분석 결과 */
export interface GapAnalysis {
  /** 역량 카테고리 (예: 지역전문성, 산업지식, 직무역량) */
  category: string;
  /** 현재 보유 수준 (0 ~ 100) */
  current: number;
  /** 목표 직무 필요 수준 (0 ~ 100) */
  required: number;
  /** 부족분 (required - current) */
  gap: number;
}

/** 추천 교육 과정 */
export interface RecommendedEducation {
  /** 교육 과정명 */
  name: string;
  /** 제공 기관 */
  provider: string;
  /** 추천 사유 */
  reason: string;
  /** 우선순위 (1이 가장 높음) */
  priority: number;
}

/** 추천 자격증 */
export interface RecommendedCertification {
  /** 자격증명 */
  name: string;
  /** 발급 기관 */
  organization: string;
  /** 추천 사유 */
  reason: string;
  /** 우선순위 (1이 가장 높음) */
  priority: number;
}

/** 추천 경험/프로젝트 */
export interface RecommendedExperience {
  /** 추천 경험 설명 */
  description: string;
  /** 추천 사유 */
  reason: string;
  /** 우선순위 (1이 가장 높음) */
  priority: number;
}

/** 경력 개발 로드맵 추천 최종 결과 */
export interface CareerRecommendation {
  /** 목표 직무명 */
  targetRole: string;
  /** 현재 역량 종합 점수 (0 ~ 100) */
  currentScore: number;
  /** 역량 갭 분석 목록 */
  gapAnalysis: GapAnalysis[];
  /** 추천 교육 과정 목록 */
  recommendedEducations: RecommendedEducation[];
  /** 추천 자격증 목록 */
  recommendedCertifications: RecommendedCertification[];
  /** 추천 경험 목록 */
  recommendedExperiences: RecommendedExperience[];
  /** 종합 로드맵 설명 */
  overallRoadmap: string;
}

// -----------------------------------------------------------
// 3. 글로벌 비즈니스 컨설팅 챗봇 관련 타입
// -----------------------------------------------------------

/** 답변 출처 정보 */
export interface SourceInfo {
  /** 출처 제목 */
  title: string;
  /** 출처 URL (선택) */
  url?: string;
  /** 제공 기관 */
  organization: string;
}

/** 챗봇 응답 결과 */
export interface ChatbotResponse {
  /** 질문에 대한 답변 텍스트 */
  answer: string;
  /** 참고 출처 목록 */
  sources: SourceInfo[];
  /** 연관 질문 제안 목록 */
  relatedQuestions: string[];
  /** 신뢰도 수준 */
  confidence: 'high' | 'medium' | 'low';
}

/** FAQ 지식 베이스 엔트리 */
export interface FAQEntry {
  /** 질문 텍스트 */
  question: string;
  /** 답변 텍스트 */
  answer: string;
  /** 카테고리 (예: 수출, 법인설립, FTA, 지재권) */
  category: string;
  /** 출처 정보 */
  sources: SourceInfo[];
  /** 연관 질문 목록 */
  relatedQuestions: string[];
}

/** FAQ 매칭 결과 */
export interface FAQMatchResult {
  /** 매칭된 FAQ 엔트리 */
  faq: FAQEntry;
  /** 유사도 점수 (0 ~ 1) */
  score: number;
}

// -----------------------------------------------------------
// 4. AI 서비스 공통 타입
// -----------------------------------------------------------

/** AI 서비스 기본 에러 */
export class AIServiceError extends Error {
  constructor(
    message: string,
    public readonly serviceName: string,
    public readonly originalError?: unknown
  ) {
    super(`[${serviceName}] ${message}`);
    this.name = 'AIServiceError';
  }
}

/** 역량 추출기 인터페이스 */
export interface CompetencyExtractor {
  analyzeCompetency(
    text: string,
    options?: CompetencyExtractOptions
  ): CompetencyExtractionResult;
}

/** 경력 추천기 인터페이스 */
export interface CareerRecommender {
  recommendCareerPath(
    userCompetency: CompetencyExtractionResult,
    targetRole?: string
  ): CareerRecommendation;
}

/** 컨설팅 챗봇 인터페이스 */
export interface ConsultingChatbot {
  getAnswer(query: string, userId?: string): Promise<ChatbotResponse>;
}

/** AI 서비스 팩토리 결과 */
export interface AIServiceCollection {
  competency: CompetencyExtractor;
  career: CareerRecommender;
  chatbot: ConsultingChatbot;
}
