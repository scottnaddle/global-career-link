// ============================================================
// 경력 개발 로드맵 추천 엔진 단위 테스트
// CareerPathRecommender의 핵심 기능 검증
// ============================================================

import { describe, it, expect } from 'vitest';
import { CareerPathRecommender } from '../../app/lib/ai/career-recommender';
import { CompetencyExtractionResult } from '../../app/lib/ai/types';

const recommender = new CareerPathRecommender();

// 테스트용 역량 데이터
function createMockCompetency(overrides?: Partial<CompetencyExtractionResult>): CompetencyExtractionResult {
  return {
    regional: [{ region: '동남아', keywords: ['베트남'], confidence: 0.4 }],
    industrial: [{ industry: 'IT', keywords: ['소프트웨어'], confidence: 0.3 }],
    functional: [
      { skill: '계약협상', keywords: ['계약', '협상'], confidence: 0.5 },
    ],
    softSkills: [{ skill: '크로스컬쳐커뮤니케이션', confidence: 0.4 }],
    rawKeywords: ['베트남', '계약'],
    summary: '동남아 IT 시장에서 계약 협상 경험을 보유한 주니어 전문가',
    ...overrides,
  };
}

describe('CareerPathRecommender', () => {
  // ----------------------------------------------------------
  // 1. 기본 추천 기능
  // ----------------------------------------------------------
  describe('기본 추천 기능', () => {
    it('목표 직무 없이도 추천 결과를 생성한다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency());
      expect(result.targetRole).toBeTruthy();
      expect(result.currentScore).toBeGreaterThan(0);
      expect(result.gapAnalysis.length).toBeGreaterThan(0);
    });

    it('목표 직무를 지정하면 해당 직무명이 결과에 반영된다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency(), '해외영업 전문가');
      expect(result.targetRole).toBe('해외영업 전문가');
    });

    it('추천 교육과 자격증을 반환한다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency(), '해외 M&A 전문가');
      expect(result.recommendedEducations.length).toBeGreaterThan(0);
      expect(result.recommendedCertifications.length).toBeGreaterThan(0);
      expect(result.recommendedExperiences.length).toBeGreaterThan(0);
    });

    it('overallRoadmap이 비어있지 않다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency());
      expect(result.overallRoadmap.length).toBeGreaterThan(10);
    });
  });

  // ----------------------------------------------------------
  // 2. 역량 갭(Gap) 분석 테스트
  // ----------------------------------------------------------
  describe('역량 갭(Gap) 분석', () => {
    it('현재 역량과 목표 역량 간의 차이를 분석한다', () => {
      // 지역 점수가 낮은 사용자
      const lowRegional = createMockCompetency({
        regional: [],
        industrial: [{ industry: 'IT', keywords: ['소프트웨어'], confidence: 0.7 }],
        functional: [{ skill: '계약협상', keywords: ['계약'], confidence: 0.9 }],
        softSkills: [{ skill: '크로스컬쳐커뮤니케이션', confidence: 0.7 }],
        summary: '계약 협상 경험',
      });
      const result = recommender.recommendCareerPath(lowRegional, '해외영업 전문가');

      // 지역 전문성 갭이 있을 것
      const regionalGap = result.gapAnalysis.find(g => g.category === '지역전문성');
      expect(regionalGap).toBeDefined();
      expect(regionalGap!.gap).toBeGreaterThanOrEqual(0);
    });
  });

  // ----------------------------------------------------------
  // 3. 다양한 목표 직무 테스트
  // ----------------------------------------------------------
  describe('목표 직무별 추천', () => {
    const targetRoles = ['해외영업 전문가', '수출입 관리자', '해외 M&A 전문가', '해외 프로젝트 매니저', '글로벌 사업개발(BD) 매니저'];

    for (const role of targetRoles) {
      it(`'${role}'에 대한 추천 결과를 생성한다`, () => {
        const result = recommender.recommendCareerPath(createMockCompetency(), role);
        expect(result.targetRole).toBe(role);
        expect(result.recommendedEducations.length).toBeGreaterThan(0);
        expect(result.recommendedCertifications.length).toBeGreaterThan(0);
        expect(result.overallRoadmap).toBeTruthy();
      });
    }
  });

  // ----------------------------------------------------------
  // 4. 우선순위 정렬 테스트
  // ----------------------------------------------------------
  describe('추천 우선순위 정렬', () => {
    it('추천 교육이 우선순위 순서로 정렬되어 있다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency(), '해외영업 전문가');
      for (let i = 1; i < result.recommendedEducations.length; i++) {
        expect(result.recommendedEducations[i - 1].priority)
          .toBeLessThanOrEqual(result.recommendedEducations[i].priority);
      }
    });

    it('추천 자격증이 우선순위 순서로 정렬되어 있다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency(), '해외영업 전문가');
      for (let i = 1; i < result.recommendedCertifications.length; i++) {
        expect(result.recommendedCertifications[i - 1].priority)
          .toBeLessThanOrEqual(result.recommendedCertifications[i].priority);
      }
    });
  });

  // ----------------------------------------------------------
  // 5. 에지 케이스
  // ----------------------------------------------------------
  describe('에지 케이스', () => {
    it('빈 역량 데이터로도 결과를 생성한다', () => {
      const empty: CompetencyExtractionResult = {
        regional: [],
        industrial: [],
        functional: [],
        softSkills: [],
        rawKeywords: [],
        summary: '',
      };
      const result = recommender.recommendCareerPath(empty);
      expect(result).toBeDefined();
      expect(result.currentScore).toBeGreaterThanOrEqual(0);
    });

    it('존재하지 않는 목표 직무는 기본 직무로 대체된다', () => {
      const result = recommender.recommendCareerPath(createMockCompetency(), '존재하지않는직무' as any);
      // fallback으로 가장 가까운 직무가 선택됨
      expect(result.recommendedEducations.length).toBeGreaterThan(0);
    });
  });
});
