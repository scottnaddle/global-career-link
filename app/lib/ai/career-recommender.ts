// ============================================================
// 경력 개발 로드맵 추천 엔진
// 사용자의 현재 역량과 목표를 분석하여 맞춤형 경력 개발 경로 추천
// 현재는 규칙 기반 (룩업 테이블) / 향후 협업 필터링으로 확장 가능
// ============================================================

import {
  CompetencyExtractionResult,
  CareerRecommendation,
  GapAnalysis,
  RecommendedEducation,
  RecommendedCertification,
  RecommendedExperience,
  CareerRecommender,
  AIServiceError,
} from './types';

// -----------------------------------------------------------
// 목표 직무별 필요 역량 매트릭스
// 각 목표 직무에 대해 필요한 역량 수준(0~100)을 정의
// -----------------------------------------------------------

interface CompetencyRequirements {
  /** 지역 전문성 점수 */
  regional: number;
  /** 산업 지식 점수 */
  industrial: number;
  /** 직무 기능 점수 */
  functional: number;
  /** 소프트 스킬 점수 */
  softSkills: number;
}

/**
 * 목표 직무별 필요 역량 매트릭스
 * key: 목표 직무명
 * value: 각 역량 카테고리별 필요 점수 (0~100)
 */
const GOAL_COMPETENCY_MATRIX: Record<string, CompetencyRequirements> = {
  '해외영업 전문가': {
    regional: 70,
    industrial: 60,
    functional: 80,
    softSkills: 75,
  },
  '수출입 관리자': {
    regional: 60,
    industrial: 50,
    functional: 85,
    softSkills: 60,
  },
  '해외법인장': {
    regional: 90,
    industrial: 75,
    functional: 80,
    softSkills: 90,
  },
  '글로벌 마케팅 매니저': {
    regional: 70,
    industrial: 75,
    functional: 65,
    softSkills: 80,
  },
  '해외 M&A 전문가': {
    regional: 60,
    industrial: 70,
    functional: 90,
    softSkills: 70,
  },
  '국제 물류 관리자': {
    regional: 50,
    industrial: 60,
    functional: 85,
    softSkills: 60,
  },
  'FTA/관세 전문가': {
    regional: 50,
    industrial: 60,
    functional: 95,
    softSkills: 55,
  },
  '해외 지재권 전문가': {
    regional: 50,
    industrial: 50,
    functional: 90,
    softSkills: 60,
  },
  '글로벌 사업개발(BD) 매니저': {
    regional: 80,
    industrial: 80,
    functional: 85,
    softSkills: 85,
  },
  '해외 프로젝트 매니저': {
    regional: 75,
    industrial: 75,
    functional: 80,
    softSkills: 80,
  },
};

// -----------------------------------------------------------
// 추천 교육 과정 데이터
// -----------------------------------------------------------

interface EducationEntry {
  name: string;
  provider: string;
  category: string;
  gapCategory: string;
}

const EDUCATION_DATABASE: EducationEntry[] = [
  // 지역 전문성
  { name: '베트남 진출 전략 과정', provider: 'KOTRA 글로벌연수센터', category: 'regional', gapCategory: '지역전문성' },
  { name: '중동 시장 이해와 진출 전략', provider: 'KOTRA 글로벌연수센터', category: 'regional', gapCategory: '지역전문성' },
  { name: '동남아 비즈니스 실무', provider: '한국무역협회', category: 'regional', gapCategory: '지역전문성' },
  { name: '북미 시장 진출 전략', provider: 'KOTRA', category: 'regional', gapCategory: '지역전문성' },
  // 산업 지식
  { name: 'K-뷰티 글로벌 마케팅 전략', provider: '한국화장품협회', category: 'industrial', gapCategory: '산업지식' },
  { name: '이차전지 산업 이해', provider: '한국배터리산업협회', category: 'industrial', gapCategory: '산업지식' },
  { name: '글로벌 헬스케어 시장 분석', provider: '한국바이오협회', category: 'industrial', gapCategory: '산업지식' },
  { name: '반도체 산업 동향과 전망', provider: '한국반도체산업협회', category: 'industrial', gapCategory: '산업지식' },
  // 직무 역량
  { name: '수출계약 실무와 클레임 대응', provider: '한국무역협회', category: 'functional', gapCategory: '직무역량' },
  { name: 'FTA 원산지 관리 실무', provider: '관세청 FTA포털', category: 'functional', gapCategory: '직무역량' },
  { name: '해외 M&A 실무 과정', provider: '매일경제 MNB', category: 'functional', gapCategory: '직무역량' },
  { name: '국제계약서 작성과 협상', provider: '법무법인 광장', category: 'functional', gapCategory: '직무역량' },
  { name: '해외 법인 설립 실무', provider: 'KOTRA', category: 'functional', gapCategory: '직무역량' },
  // 소프트 스킬
  { name: '크로스컬쳐 커뮤니케이션', provider: '한국국제협력단', category: 'softSkills', gapCategory: '소프트스킬' },
  { name: '글로벌 비즈니스 협상 스킬', provider: 'KOTRA 글로벌연수센터', category: 'softSkills', gapCategory: '소프트스킬' },
  { name: '비즈니스 영어 실전 과정', provider: '한국무역협회', category: 'softSkills', gapCategory: '소프트스킬' },
];

// -----------------------------------------------------------
// 추천 자격증 데이터
// -----------------------------------------------------------

interface CertificationEntry {
  name: string;
  organization: string;
  gapCategory: string;
}

const CERTIFICATION_DATABASE: CertificationEntry[] = [
  { name: '국제무역사 1급', organization: '한국무역협회', gapCategory: '직무역량' },
  { name: '원산지관리사', organization: '관세청', gapCategory: '직무역량' },
  { name: '관세사', organization: '관세청', gapCategory: '직무역량' },
  { name: '국제물류관리사', organization: '한국국제물류협회', gapCategory: '직무역량' },
  { name: 'FTA 활용전문가', organization: '한국FTA산업협회', gapCategory: '직무역량' },
  { name: '해외영업 3급', organization: '한국무역협회', gapCategory: '직무역량' },
  { name: 'CIPS(국제조달전문가)', organization: 'CIPS', gapCategory: '직무역량' },
  { name: 'CISSP(정보보안전문가)', organization: 'ISC²', gapCategory: '소프트스킬' },
  { name: 'PMP(프로젝트관리전문가)', organization: 'PMI', gapCategory: '소프트스킬' },
  { name: '비즈니스 영어 TOEIC Speaking', organization: 'ETS', gapCategory: '소프트스킬' },
];

// -----------------------------------------------------------
// 추천 경험/프로젝트 데이터
// -----------------------------------------------------------

interface ExperienceEntry {
  description: string;
  gapCategory: string;
}

const EXPERIENCE_DATABASE: ExperienceEntry[] = [
  { description: '해외 전시회 참가 (바이어 미팅 및 네트워킹)', gapCategory: '지역전문성' },
  { description: '현지 시장 조사 프로젝트 수행', gapCategory: '지역전문성' },
  { description: '해외 바이어 대상 제품 프레젠테이션', gapCategory: '직무역량' },
  { description: '국제 계약서 검토 및 협상 실무', gapCategory: '직무역량' },
  { description: '해외 법인 설립 프로젝트 참여', gapCategory: '직무역량' },
  { description: 'FTA 원산지증명서 발급 실무', gapCategory: '직무역량' },
  { description: '해외 파트너사 실사 (Due Diligence)', gapCategory: '직무역량' },
  { description: '다국적 팀 프로젝트 리드 경험', gapCategory: '소프트스킬' },
  { description: '해외 출장 및 현지 파트너 미팅', gapCategory: '소프트스킬' },
  { description: '글로벌 컨퍼런스 발표 경험', gapCategory: '소프트스킬' },
];

// -----------------------------------------------------------
// 경력 개발 로드맵 추천 엔진 구현
// -----------------------------------------------------------

/**
 * CareerRecommender 인터페이스의 구현체
 * 사용자의 현재 역량과 목표 직무를 분석하여
 * 맞춤형 경력 개발 경로(교육, 자격증, 경험)를 추천한다.
 */
export class CareerPathRecommender implements CareerRecommender {
  /**
   * 사용자의 현재 역량 분석 결과와 목표 직무를 기반으로
   * 경력 개발 로드맵을 추천한다.
   *
   * @param userCompetency - 역량 키워드 추출 결과
   * @param targetRole - 목표 직무명 (생략 시 가장 적합한 직무 자동 추천)
   * @returns 경력 개발 로드맵 추천 결과
   */
  recommendCareerPath(
    userCompetency: CompetencyExtractionResult,
    targetRole?: string
  ): CareerRecommendation {
    try {
      // 1. 현재 역량 점수 계산
      const currentScores = this.calculateCurrentScores(userCompetency);

      // 2. 목표 직무 결정
      const resolvedTarget = targetRole || this.suggestTargetRole(currentScores);
      const requirements = GOAL_COMPETENCY_MATRIX[resolvedTarget];

      if (!requirements) {
        // 정의되지 않은 직무는 가장 가까운 매칭으로 fallback
        const fallbackRole = this.suggestTargetRole(currentScores);
        return this.recommendCareerPath(userCompetency, fallbackRole);
      }

      // 3. 역량 갭 분석
      const gapAnalysis = this.analyzeGaps(currentScores, requirements);

      // 4. 갭 기반 추천 아이템 선정
      const educations = this.recommendEducations(gapAnalysis);
      const certifications = this.recommendCertifications(gapAnalysis);
      const experiences = this.recommendExperiences(gapAnalysis);

      // 5. 종합 점수 계산
      const currentScore = this.calculateOverallScore(currentScores, requirements);

      // 6. 종합 로드맵 생성
      const overallRoadmap = this.buildRoadmap(
        resolvedTarget,
        gapAnalysis,
        currentScore
      );

      return {
        targetRole: resolvedTarget,
        currentScore,
        gapAnalysis,
        recommendedEducations: educations,
        recommendedCertifications: certifications,
        recommendedExperiences: experiences,
        overallRoadmap,
      };
    } catch (error) {
      if (error instanceof AIServiceError) throw error;
      throw new AIServiceError(
        '경력 로드맵 추천 중 오류가 발생했습니다.',
        'CareerPathRecommender',
        error
      );
    }
  }

  /**
   * 역량 추출 결과에서 각 카테고리별 현재 점수 계산
   * 각 항목의 confidence 합계를 기반으로 0~100 점수 산출
   */
  private calculateCurrentScores(
    competency: CompetencyExtractionResult
  ): CompetencyRequirements {
    const toScore = (
      items: Array<{ confidence: number }>
    ): number => {
      if (items.length === 0) return 0;
      const totalConfidence = items.reduce((sum, item) => sum + item.confidence, 0);
      // confidence의 총합을 0~100 스케일로 변환 (항목당 최대 1.0, 최대 10개 가정)
      const raw = (totalConfidence / items.length) * 100;
      return Math.min(100, Math.round(raw));
    };

    return {
      regional: toScore(competency.regional),
      industrial: toScore(competency.industrial),
      functional: toScore(competency.functional),
      softSkills: toScore(competency.softSkills),
    };
  }

  /**
   * 현재 역량에 가장 적합한 목표 직무 추천
   * 가장 근접한 요구사항을 가진 직무 선택
   */
  private suggestTargetRole(
    currentScores: CompetencyRequirements
  ): string {
    let bestMatch = '해외영업 전문가';
    let bestDistance = Infinity;

    for (const [role, req] of Object.entries(GOAL_COMPETENCY_MATRIX)) {
      const distance =
        Math.abs(currentScores.regional - req.regional) +
        Math.abs(currentScores.industrial - req.industrial) +
        Math.abs(currentScores.functional - req.functional) +
        Math.abs(currentScores.softSkills - req.softSkills);

      if (distance < bestDistance) {
        bestDistance = distance;
        bestMatch = role;
      }
    }

    return bestMatch;
  }

  /**
   * 현재 역량과 목표 직무 필요 역량 간의 갭 분석 수행
   */
  private analyzeGaps(
    current: CompetencyRequirements,
    required: CompetencyRequirements
  ): GapAnalysis[] {
    const categories: Array<{
      key: keyof CompetencyRequirements;
      label: string;
    }> = [
      { key: 'regional', label: '지역전문성' },
      { key: 'industrial', label: '산업지식' },
      { key: 'functional', label: '직무역량' },
      { key: 'softSkills', label: '소프트스킬' },
    ];

    return categories.map(({ key, label }) => ({
      category: label,
      current: current[key],
      required: required[key],
      gap: Math.max(0, required[key] - current[key]),
    }));
  }

  /**
   * 역량 갭을 메울 교육 과정 추천
   */
  private recommendEducations(gaps: GapAnalysis[]): RecommendedEducation[] {
    const recommendations: RecommendedEducation[] = [];

    // 갭이 큰 카테고리 순으로 정렬 (내림차순)
    const sortedGaps = [...gaps].sort((a, b) => b.gap - a.gap);

    for (const gap of sortedGaps) {
      if (gap.gap <= 10) continue; // 10점 이하 갭은 추천 불필요

      const matchingEdu = EDUCATION_DATABASE.filter(
        (edu) => edu.gapCategory === gap.category
      );

      matchingEdu.forEach((edu) => {
        recommendations.push({
          name: edu.name,
          provider: edu.provider,
          reason: `${gap.category} 역량 보강 필요 (갭: ${gap.gap}점)`,
          priority: gap.gap >= 30 ? 1 : gap.gap >= 20 ? 2 : 3,
        });
      });
    }

    // 우선순위 정렬 및 상위 5개 반환
    return recommendations
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5);
  }

  /**
   * 역량 갭을 메울 자격증 추천
   */
  private recommendCertifications(gaps: GapAnalysis[]): RecommendedCertification[] {
    const recommendations: RecommendedCertification[] = [];

    // 직무역량 갭이 있으면 관련 자격증 추천
    const functionalGap = gaps.find((g) => g.category === '직무역량');
    if (functionalGap && functionalGap.gap > 10) {
      const certs = CERTIFICATION_DATABASE.filter(
        (c) => c.gapCategory === '직무역량'
      );
      certs.slice(0, 3).forEach((cert, idx) => {
        recommendations.push({
          name: cert.name,
          organization: cert.organization,
          reason: `${functionalGap.category} 역량 입증 및 보강 (갭: ${functionalGap.gap}점)`,
          priority: idx + 1,
        });
      });
    }

    // 소프트스킬 갭이 있으면 관련 자격증 추천
    const softGap = gaps.find((g) => g.category === '소프트스킬');
    if (softGap && softGap.gap > 10) {
      const certs = CERTIFICATION_DATABASE.filter(
        (c) => c.gapCategory === '소프트스킬'
      );
      certs.slice(0, 2).forEach((cert, idx) => {
        recommendations.push({
          name: cert.name,
          organization: cert.organization,
          reason: `${softGap.category} 역량 강화 (갭: ${softGap.gap}점)`,
          priority: 2 + idx,
        });
      });
    }

    return recommendations.sort((a, b) => a.priority - b.priority);
  }

  /**
   * 역량 갭을 메울 경험/프로젝트 추천
   */
  private recommendExperiences(gaps: GapAnalysis[]): RecommendedExperience[] {
    const recommendations: RecommendedExperience[] = [];

    const sortedGaps = [...gaps].sort((a, b) => b.gap - a.gap);

    for (const gap of sortedGaps) {
      if (gap.gap <= 10) continue;

      const matchingExp = EXPERIENCE_DATABASE.filter(
        (exp) => exp.gapCategory === gap.category
      );

      matchingExp.forEach((exp) => {
        recommendations.push({
          description: exp.description,
          reason: `${gap.category} 실무 경험 축적 필요 (갭: ${gap.gap}점)`,
          priority: gap.gap >= 30 ? 1 : gap.gap >= 20 ? 2 : 3,
        });
      });
    }

    return recommendations
      .sort((a, b) => a.priority - b.priority)
      .slice(0, 5);
  }

  /**
   * 현재 역량의 종합 점수 계산
   * 필요한 역량 대비 현재 보유 비율
   */
  private calculateOverallScore(
    current: CompetencyRequirements,
    required: CompetencyRequirements
  ): number {
    const totalRequired =
      required.regional + required.industrial + required.functional + required.softSkills;
    const totalCurrent =
      Math.min(current.regional, required.regional) +
      Math.min(current.industrial, required.industrial) +
      Math.min(current.functional, required.functional) +
      Math.min(current.softSkills, required.softSkills);

    if (totalRequired === 0) return 0;
    return Math.round((totalCurrent / totalRequired) * 100);
  }

  /**
   * 종합 경력 개발 로드맵 텍스트 생성
   */
  private buildRoadmap(
    targetRole: string,
    gaps: GapAnalysis[],
    currentScore: number
  ): string {
    const significantGaps = gaps.filter((g) => g.gap > 10);
    const totalGap = gaps.reduce((sum, g) => sum + g.gap, 0);

    const lines: string[] = [];
    lines.push(`[목표 직무] ${targetRole}`);
    lines.push(`[현재 적합도] ${currentScore}%`);
    lines.push('');

    if (significantGaps.length === 0) {
      lines.push('축하합니다! 현재 역량이 목표 직무 요구사항에 근접합니다.');
      lines.push('실전 경험을 통해 역량을 더욱 다듬는 것을 추천합니다.');
    } else {
      lines.push('[보강이 필요한 영역]');
      for (const gap of significantGaps) {
        const bar = '█'.repeat(Math.min(Math.round(gap.gap / 5), 20));
        const empty = '░'.repeat(Math.max(20 - Math.round(gap.gap / 5), 0));
        lines.push(`  ${gap.category}: 현재 ${gap.current}점 → 필요 ${gap.required}점 (갭 ${gap.gap}점)`);
        lines.push(`  ${bar}${empty}`);
      }
      lines.push('');
      lines.push('[추천 단계]');
      lines.push('  1단계: 직무 역량 교육 수강 및 자격증 취득 (갭이 가장 큰 영역 우선)');
      lines.push('  2단계: 실전 프로젝트/경험을 통한 역량 강화');
      lines.push('  3단계: 네트워킹 및 멘토링을 통한 지속적 성장');
    }

    return lines.join('\n');
  }
}
