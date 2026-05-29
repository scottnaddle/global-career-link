// ============================================================
// AI 역량 키워드 추출 서비스 단위 테스트
// CompetencyKeywordExtractor의 핵심 기능 검증
// ============================================================

import { describe, it, expect } from 'vitest';
import { CompetencyKeywordExtractor } from '../../app/lib/ai/competency-extractor';

const extractor = new CompetencyKeywordExtractor();

describe('CompetencyKeywordExtractor', () => {
  // ----------------------------------------------------------
  // 1. 지역 역량 추출 테스트
  // ----------------------------------------------------------
  describe('지역(Regional) 역량 추출', () => {
    it('동남아 지역 키워드를 추출한다', () => {
      const text = '베트남 호치민에서 현지 법인을 설립하고 인도네시아 자카르타에 지사를 열었습니다. ASEAN 시장 진출을 주도했습니다.';
      const result = extractor.analyzeCompetency(text);
      expect(result.regional.length).toBeGreaterThan(0);

      const regions = result.regional.map(r => r.region);
      expect(regions).toContain('동남아');
      expect(regions).toContain('베트남');
      expect(regions).toContain('인도네시아');
    });

    it('북미/유럽 지역 키워드를 추출한다', () => {
      const text = '미국 LA 지사에서 3년간 근무하며 북미 시장 개척을 담당했습니다. 독일 프랑크푸르트에서 유럽 바이어와 계약을 체결했습니다.';
      const result = extractor.analyzeCompetency(text);
      const regions = result.regional.map(r => r.region);
      expect(regions).toContain('북미');
      expect(regions).toContain('유럽');
    });

    it('중동 지역 키워드를 추출한다', () => {
      const text = '두바이와 사우디 리야드에서 플랜트 수주 프로젝트를 성공적으로 수행했습니다.';
      const result = extractor.analyzeCompetency(text);
      const regions = result.regional.map(r => r.region);
      expect(regions).toContain('중동');
    });

    it('지역 키워드가 없는 텍스트는 빈 배열을 반환한다', () => {
      const text = '내부 보고서 작성 및 팀 미팅을 주관했습니다.';
      const result = extractor.analyzeCompetency(text);
      expect(result.regional).toEqual([]);
    });
  });

  // ----------------------------------------------------------
  // 2. 산업 역량 추출 테스트
  // ----------------------------------------------------------
  describe('산업(Industrial) 역량 추출', () => {
    it('IT/소프트웨어 산업 키워드를 추출한다', () => {
      const text = 'IT 솔루션 수출을 위해 AI 기반 핀테크 플랫폼을 개발했습니다. 클라우드 인프라를 구축하고 디지털전환(DX) 프로젝트를 주도했습니다.';
      const result = extractor.analyzeCompetency(text);
      const industries = result.industrial.map(i => i.industry);
      expect(industries).toContain('IT');
    });

    it('배터리/이차전지 산업 키워드를 추출한다', () => {
      const text = '리튬이온 배터리 양극재를 유럽 완성차 업체에 수출했습니다. ESS 사업 개발을 주도했습니다.';
      const result = extractor.analyzeCompetency(text);
      const industries = result.industrial.map(i => i.industry);
      expect(industries).toContain('배터리');
    });

    it('화장품/K-뷰티 산업 키워드를 추출한다', () => {
      const text = 'K-뷰티 마스크팩을 중국과 동남아 시장에 수출했습니다. 기초화장품 브랜드의 해외 진출을 지원했습니다.';
      const result = extractor.analyzeCompetency(text);
      const industries = result.industrial.map(i => i.industry);
      expect(industries).toContain('화장품');
    });
  });

  // ----------------------------------------------------------
  // 3. 직무 기능 역량 추출 테스트
  // ----------------------------------------------------------
  describe('직무 기능(Functional) 역량 추출', () => {
    it('계약 협상/바이어발굴 키워드를 추출한다', () => {
      const text = '현지 바이어를 발굴하고 계약 협상을 주도하여 연간 500만불 수출 계약을 체결했습니다.';
      const result = extractor.analyzeCompetency(text);
      const skills = result.functional.map(f => f.skill);
      expect(skills).toContain('바이어발굴');
      expect(skills).toContain('계약협상');
    });

    it('관세/통관 관련 키워드를 추출한다', () => {
      const text = 'FTA 원산지 증명을 관리하고 관세 환급 업무를 처리했습니다.';
      const result = extractor.analyzeCompetency(text);
      const skills = result.functional.map(f => f.skill);
      expect(skills).toContain('관세/통관');
    });

    it('현지법인설립 키워드를 추출한다', () => {
      const text = '베트남에 100% 외자 현지 법인을 설립하고 합작투자(JV) 계약을 체결했습니다.';
      const result = extractor.analyzeCompetency(text);
      const skills = result.functional.map(f => f.skill);
      expect(skills).toContain('현지법인설립');
    });
  });

  // ----------------------------------------------------------
  // 4. 소프트 스킬 추출 테스트
  // ----------------------------------------------------------
  describe('소프트 스킬(Soft Skills) 추출', () => {
    it('크로스컬쳐커뮤니케이션 키워드를 추출한다', () => {
      const text = '다양한 국적의 팀원들과 크로스컬쳐 커뮤니케이션을 통해 프로젝트를 성공적으로 이끌었습니다.';
      const result = extractor.analyzeCompetency(text);
      const skills = result.softSkills.map(s => s.skill);
      expect(skills).toContain('크로스컬쳐커뮤니케이션');
    });
  });

  // ----------------------------------------------------------
  // 5. 종합 요약 테스트
  // ----------------------------------------------------------
  describe('종합 분석 결과', () => {
    it('복합적인 텍스트에 대해 모든 역량 카테고리를 추출한다', () => {
      const text = `
        베트남 호치민 법인에서 IT 솔루션 수출을 담당했습니다.
        현지 바이어를 발굴하고 계약 협상을 주도하여 연간 200만불 수출 계약을 체결했습니다.
        크로스컬쳐 커뮤니케이션을 통해 현지 팀과 효과적으로 협업했습니다.
        FTA 원산지 증명 및 관세 환급 업무도 병행했습니다.
      `;
      const result = extractor.analyzeCompetency(text);

      // 모든 카테고리가 추출되었는지 확인
      expect(result.regional.length).toBeGreaterThan(0);
      expect(result.industrial.length).toBeGreaterThan(0);
      expect(result.functional.length).toBeGreaterThan(0);
      expect(result.softSkills.length).toBeGreaterThan(0);

      // rawKeywords에 원시 키워드가 포함되어 있는지
      expect(result.rawKeywords.length).toBeGreaterThan(5);

      // summary가 비어있지 않은지
      expect(result.summary.length).toBeGreaterThan(10);
    });

    it('빈 텍스트에 대해 빈 결과를 반환한다', () => {
      const result = extractor.analyzeCompetency('');
      expect(result.regional).toEqual([]);
      expect(result.industrial).toEqual([]);
      expect(result.functional).toEqual([]);
      expect(result.softSkills).toEqual([]);
      expect(result.rawKeywords).toEqual([]);
      expect(result.summary).toContain('분석할');
    });
  });

  // ----------------------------------------------------------
  // 6. 신뢰도(Confidence) 점수 테스트
  // ----------------------------------------------------------
  describe('신뢰도(Confidence) 점수', () => {
    it('매칭된 키워드 수에 따라 신뢰도가 0~1 사이로 계산된다', () => {
      const text = '베트남 하노이와 호치민에서 시장조사를 수행했습니다. 인도네시아 자카르타에서 바이어를 만났습니다.';
      const result = extractor.analyzeCompetency(text);
      for (const r of result.regional) {
        expect(r.confidence).toBeGreaterThanOrEqual(0);
        expect(r.confidence).toBeLessThanOrEqual(1);
      }
    });
  });
});
