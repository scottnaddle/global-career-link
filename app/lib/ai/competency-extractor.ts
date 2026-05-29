// ============================================================
// AI 역량 키워드 추출 서비스
// 사용자의 경력/프로젝트 자유 텍스트에서 핵심 역량 키워드 추출
// 한국어 해외사업 도메인 특화 키워드 사전 기반
// ============================================================

import {
  CompetencyExtractionResult,
  CompetencyExtractOptions,
  CompetencyExtractor,
  RegionalCompetency,
  IndustrialCompetency,
  FunctionalCompetency,
  SoftSkillCompetency,
  AIServiceError,
} from './types';

// -----------------------------------------------------------
// 해외사업 도메인 특화 키워드 사전
// -----------------------------------------------------------

/** 지역 관련 키워드 사전 */
const REGIONAL_KEYWORD_DICT: Record<string, string[]> = {
  동남아: ['동남아', '태국', '베트남', '인도네시아', '필리핀', '말레이시아', '싱가포르', '미얀마', '캄보디아', '라오스', 'ASEAN'],
  베트남: ['베트남', '하노이', '호치민', '다낭', '하이퐁', '빈증', '동나이'],
  인도네시아: ['인도네시아', '자카르타', '자바', '수마트라', '칼리만탄'],
  중국: ['중국', '상하이', '베이징', '광저우', '선전', '칭다오', '홍콩', '대만', '홍콩'],
  일본: ['일본', '도쿄', '오사카', '나고야', '후쿠오카'],
  북미: ['북미', '미국', '캐나다', '멕시코', '뉴욕', 'LA', '실리콘밸리'],
  유럽: ['유럽', '독일', '영국', '프랑스', '네덜란드', '스페인', '이탈리아', '폴란드', 'EU'],
  중남미: ['중남미', '브라질', '칠레', '아르헨티나', '콜롬비아', '페루', '파나마'],
  중동: ['중동', 'UAE', '사우디', '카타르', '쿠웨이트', '오만', '바레인', '이란', '이라크', '두바이', '아부다비', '리야드'],
  아프리카: ['아프리카', '남아공', '나이지리아', '케냐', '이집트', '탄자니아', '가나', '모로코'],
};

/** 산업 관련 키워드 사전 */
const INDUSTRIAL_KEYWORD_DICT: Record<string, string[]> = {
  IT: ['IT', '소프트웨어', '클라우드', 'AI', '인공지능', '블록체인', '빅데이터', '사물인터넷', 'IoT', '핀테크', '디지털전환', 'DX'],
  소비재: ['소비재', '생활용품', '식품', '음료', '의류', '패션', '가전', '유통', '소매', '이커머스', '온라인쇼핑'],
  자동차: ['자동차', '전기차', 'EV', '부품', '완성차', '현대차', '기아', '배터리'],
  배터리: ['배터리', '이차전지', '리튬이온', 'ESS', '전지재료', '양극재', '음극재', '분리막', '전해질', 'LG에너지솔루션', '삼성SDI', 'SK온'],
  반도체: ['반도체', '메모리', '시스템반도체', '파운드리', '삼성전자', 'SK하이닉스'],
  에너지: ['에너지', '발전', '신재생', '태양광', '풍력', '수소', '원자력', '석유', '가스', '플랜트', '정유'],
  플랜트: ['플랜트', '건설', '토목', '인프라', 'E&P', '사업개발', '엔지니어링', 'EPC'],
  방산: ['방산', '방위', '무기', 'K-방산', 'K9', '천무', 'FA-50', 'K2', '전차', '함정', '수출'],
  바이오: ['바이오', '제약', '의약품', '백신', '바이오시밀러', '임상', '헬스케어', '의료기기'],
  화장품: ['화장품', 'K-뷰티', '기초화장품', '색조', '마스크팩', '한국화장품'],
};

/** 직무 기능 (전문 역량) 관련 키워드 사전 */
const FUNCTIONAL_KEYWORD_DICT: Record<string, string[]> = {
  시장조사: ['시장조사', '시장분석', '시장리서치', '경쟁사분석', '소비자분석', '트렌드분석', '업무리포트'],
  바이어발굴: ['바이어발굴', '바이어', '고객개발', '영업', '세일즈', '거래처개척', '파트너발굴', '에이전트'],
  계약협상: ['계약협상', '협상', '네고시에이션', '계약체결', '계약서검토', '텀시트', 'MOU', 'LOI'],
  '관세/통관': ['관세', '통관', '수입신고', '수출신고', 'HS코드', '관세사', '관세평가', '통관절차'],
  물류관리: ['물류', '운송', '해운', '항공', '물류센터', '재고관리', 'SCM', '공급망', '포워딩', '창고', '물류비'],
  현지법인설립: ['법인설립', '법인 설립', '현지법인', '현지 법인', '지사', '지점', '사무소', '설립등기', '법인등록'],
  '합작투자(JV)': ['합작투자', 'JV', 'Joint Venture', '합작법인', '조인트벤처', 'SPC'],
  기술라이선싱: ['라이선싱', '기술이전', '로열티', '기술수출', 'IP', '특허라이선스', '기술도입'],
  'M&A': ['M&A', '인수합병', '인수', '합병', '기업인수', '자본투자', '지분투자', '실사', 'DueDiligence'],
  'FTA 활용': ['FTA', '자유무역협정', '원산지', '원산지증명', 'FTA활용', '특혜관세', '원산지관리'],
  클레임대응: ['클레임', '분쟁', '중재', '소송', '하자', '불량', '반품', '손해배상', 'LG', 'L/G'],
  지재권관리: ['지재권', '특허', '상표', '디자인', '실용신안', '저작권', '특허출원', '상표등록'],
};

/** 소프트 스킬 관련 키워드 사전 */
const SOFT_SKILL_KEYWORD_DICT: Record<string, string[]> = {
  크로스컬쳐커뮤니케이션: ['크로스컬쳐', '커뮤니케이션', '다문화', '이문화', '문화차이', '외국인협업', '글로벌커뮤니케이션'],
  위기관리: ['위기관리', '리스크관리', 'Risk Management', '위기대응', '비상계획', '리스크분석'],
  네트워킹: ['네트워킹', '인맥', '네트워크', '협회', '비즈니스미팅', '전시회', '컨퍼런스', '세미나참석'],
  언어능력: ['영어', '중국어', '일본어', '베트남어', '스페인어', '불어', '독일어', '통번역', '외국어', '어학'],
};

// -----------------------------------------------------------
// 헬퍼 함수
// -----------------------------------------------------------

/**
 * 주어진 텍스트에서 특정 키워드가 포함되어 있는지 검사하고,
 * 매칭된 키워드 목록을 반환한다.
 */
function matchKeywords(text: string, keywords: string[]): string[] {
  const normalized = text.toLowerCase();
  return keywords.filter((kw) => normalized.includes(kw.toLowerCase()));
}

/**
 * 매칭된 키워드 개수에 기반하여 신뢰도 점수 계산
 * - 0개: 0
 * - 1개: 0.4
 * - 2~3개: 0.6
 * - 4~5개: 0.8
 * - 6개 이상: 1.0
 */
function calculateConfidence(matchedCount: number, totalKeywords: number): number {
  if (totalKeywords === 0) return 0;
  if (matchedCount === 0) return 0;
  if (matchedCount === 1) return 0.4;
  if (matchedCount <= 3) return 0.6;
  if (matchedCount <= 5) return 0.8;
  return 1.0;
}

// -----------------------------------------------------------
// 역량 키워드 추출기 구현
// -----------------------------------------------------------

/**
 * CompetencyExtractor 인터페이스의 구현체
 * 한국어 해외사업 도메인 특화 키워드 사전 기반으로
 * 사용자의 경력/프로젝트 텍스트에서 핵심 역량 키워드를 추출한다.
 */
export class CompetencyKeywordExtractor implements CompetencyExtractor {
  /**
   * 사용자의 경력/프로젝트 자유 텍스트를 분석하여
   * 역량 키워드 추출 결과를 반환한다.
   *
   * @param text - 분석할 경력/프로젝트 텍스트
   * @param options - 분석 옵션 (언어 설정 등)
   * @returns 추출된 역량 정보 (지역, 산업, 직무역량, 소프트스킬, 요약)
   */
  analyzeCompetency(
    text: string,
    options?: CompetencyExtractOptions
  ): CompetencyExtractionResult {
    if (!text || text.trim().length === 0) {
      return {
        regional: [],
        industrial: [],
        functional: [],
        softSkills: [],
        rawKeywords: [],
        summary: '분석할 텍스트가 없습니다.',
      };
    }

    try {
      // 1. 지역 역량 추출
      const regional = this.extractRegional(text);

      // 2. 산업 역량 추출
      const industrial = this.extractIndustrial(text);

      // 3. 직무 기능 역량 추출
      const functional = this.extractFunctional(text);

      // 4. 소프트 스킬 추출
      const softSkills = this.extractSoftSkills(text);

      // 5. 모든 원시 키워드 수집
      const rawKeywords = this.collectRawKeywords(
        text,
        regional,
        industrial,
        functional,
        softSkills
      );

      // 6. 종합 요약 생성
      const summary = this.generateSummary(
        regional,
        industrial,
        functional,
        softSkills
      );

      return {
        regional,
        industrial,
        functional,
        softSkills,
        rawKeywords,
        summary,
      };
    } catch (error) {
      throw new AIServiceError(
        '역량 키워드 추출 중 오류가 발생했습니다.',
        'CompetencyKeywordExtractor',
        error
      );
    }
  }

  /**
   * 텍스트에서 지역 관련 키워드 추출
   */
  private extractRegional(text: string): RegionalCompetency[] {
    const result: RegionalCompetency[] = [];

    for (const [region, keywords] of Object.entries(REGIONAL_KEYWORD_DICT)) {
      const matched = matchKeywords(text, keywords);
      if (matched.length > 0) {
        result.push({
          region,
          keywords: matched,
          confidence: calculateConfidence(matched.length, keywords.length),
        });
      }
    }

    return result;
  }

  /**
   * 텍스트에서 산업 관련 키워드 추출
   */
  private extractIndustrial(text: string): IndustrialCompetency[] {
    const result: IndustrialCompetency[] = [];

    for (const [industry, keywords] of Object.entries(INDUSTRIAL_KEYWORD_DICT)) {
      const matched = matchKeywords(text, keywords);
      if (matched.length > 0) {
        result.push({
          industry,
          keywords: matched,
          confidence: calculateConfidence(matched.length, keywords.length),
        });
      }
    }

    return result;
  }

  /**
   * 텍스트에서 직무 기능 (전문 역량) 키워드 추출
   */
  private extractFunctional(text: string): FunctionalCompetency[] {
    const result: FunctionalCompetency[] = [];

    for (const [skill, keywords] of Object.entries(FUNCTIONAL_KEYWORD_DICT)) {
      const matched = matchKeywords(text, keywords);
      if (matched.length > 0) {
        result.push({
          skill,
          keywords: matched,
          confidence: calculateConfidence(matched.length, keywords.length),
        });
      }
    }

    return result;
  }

  /**
   * 텍스트에서 소프트 스킬 키워드 추출
   */
  private extractSoftSkills(text: string): SoftSkillCompetency[] {
    const result: SoftSkillCompetency[] = [];

    for (const [skill, keywords] of Object.entries(SOFT_SKILL_KEYWORD_DICT)) {
      const matched = matchKeywords(text, keywords);
      if (matched.length > 0) {
        result.push({
          skill,
          confidence: calculateConfidence(matched.length, keywords.length),
        });
      }
    }

    return result;
  }

  /**
   * 모든 카테고리에서 매칭된 키워드 수집 (중복 제거)
   */
  private collectRawKeywords(
    text: string,
    regional: RegionalCompetency[],
    industrial: IndustrialCompetency[],
    functional: FunctionalCompetency[],
    softSkills: SoftSkillCompetency[]
  ): string[] {
    const allKeywords = new Set<string>();

    for (const item of regional) {
      item.keywords.forEach((kw) => allKeywords.add(kw));
    }
    for (const item of industrial) {
      item.keywords.forEach((kw) => allKeywords.add(kw));
    }
    for (const item of functional) {
      item.keywords.forEach((kw) => allKeywords.add(kw));
    }
    for (const item of softSkills) {
      // 소프트 스킬은 매칭된 개별 키워드가 아닌 스킬명 추가
      allKeywords.add(item.skill);
    }

    return Array.from(allKeywords);
  }

  /**
   * 추출된 역량 정보를 바탕으로 종합 요약 문장 생성
   */
  private generateSummary(
    regional: RegionalCompetency[],
    industrial: IndustrialCompetency[],
    functional: FunctionalCompetency[],
    softSkills: SoftSkillCompetency[]
  ): string {
    const parts: string[] = [];

    if (regional.length > 0) {
      const regions = regional.map((r) => r.region).join(', ');
      parts.push(`지역 전문성: ${regions}`);
    }

    if (industrial.length > 0) {
      const industries = industrial.map((i) => i.industry).join(', ');
      parts.push(`산업 경험: ${industries}`);
    }

    if (functional.length > 0) {
      const skills = functional.map((f) => f.skill).join(', ');
      parts.push(`직무 역량: ${skills}`);
    }

    if (softSkills.length > 0) {
      const softs = softSkills.map((s) => s.skill).join(', ');
      parts.push(`소프트 스킬: ${softs}`);
    }

    if (parts.length === 0) {
      return '해외사업 관련 역량 키워드가 텍스트에서 발견되지 않았습니다.';
    }

    return `[역량 분석 결과] ${parts.join(' | ')}`;
  }
}
