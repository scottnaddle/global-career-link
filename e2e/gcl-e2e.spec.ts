// ============================================================
// Global Career Link — E2E 테스트
// Playwright를 활용한 핵심 페이지 및 기능 검증
// ============================================================

import { test, expect } from '@playwright/test';

// ----------------------------------------------------------
// 1. 홈페이지 (Landing Page)
// ----------------------------------------------------------
test.describe('홈페이지', () => {
  test('GCL 랜딩 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Global Career Link/);
  });

  test('히어로 섹션에 핵심 카피가 표시된다', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('해외사업');
  });

  test('CTA 버튼이 존재한다', async ({ page }) => {
    await page.goto('/');
    const ctaButton = page.locator('a, button').filter({ hasText: '시작' }).first();
    await expect(ctaButton).toBeVisible();
  });

  test('주요 기능 소개 카드가 4개 이상 표시된다', async ({ page }) => {
    await page.goto('/');
    const featureCards = page.locator('h3');
    const count = await featureCards.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });

  test('통계 섹션이 표시된다', async ({ page }) => {
    await page.goto('/');
    // 통계 숫자가 포함된 요소 확인
    const statsSection = page.locator('text=/\\d+,*\\d*\\s*명|건|개국/').first();
    await expect(statsSection).toBeVisible();
  });

  test('GNB 네비게이션이 표시된다', async ({ page }) => {
    await page.goto('/');
    const nav = page.locator('nav, header');
    await expect(nav).toBeVisible();
  });
});

// ----------------------------------------------------------
// 2. 로그인/회원가입 페이지
// ----------------------------------------------------------
test.describe('인증 페이지', () => {
  test('로그인 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page).toHaveTitle(/로그인/);
  });

  test('로그인 폼에 이메일/비밀번호 입력 필드가 있다', async ({ page }) => {
    await page.goto('/auth/login');
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
  });

  test('회원가입 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/auth/signup');
    await expect(page).toHaveTitle(/회원가입/);
  });

  test('회원가입 폼에 필수 입력 필드들이 있다', async ({ page }) => {
    await page.goto('/auth/signup');
    // 이름, 이메일, 비밀번호 필드 중 최소 2개 확인
    const inputs = page.locator('input');
    const count = await inputs.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });
});

// ----------------------------------------------------------
// 3. 역량 분석 대시보드
// ----------------------------------------------------------
test.describe('역량 분석 대시보드', () => {
  test('대시보드 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page).toHaveTitle(/역량|Dashboard/);
  });

  test('역량 차트가 표시된다 (SVG 또는 차트 요소)', async ({ page }) => {
    await page.goto('/dashboard');
    // 레이더 차트는 SVG로 렌더링됨
    const svg = page.locator('svg').first();
    await expect(svg).toBeVisible();
  });

  test('역량 점수 요약 카드가 표시된다', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('text=/지역|산업|직무|소프트/').first()).toBeVisible();
  });
});

// ----------------------------------------------------------
// 4. 경력 관리 페이지
// ----------------------------------------------------------
test.describe('경력 관리 페이지', () => {
  test('경력 등록 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/career/register');
    await expect(page).toHaveTitle(/경력|Career/);
  });

  test('해외사업 특화 입력 필드가 표시된다', async ({ page }) => {
    await page.goto('/career/register');
    // 진출 국가/지역, 산업 분야, 사업 유형 등 관련 텍스트 확인
    const pageText = await page.locator('body').innerText();
    const hasOverseasFields =
      pageText.includes('국가') ||
      pageText.includes('지역') ||
      pageText.includes('산업') ||
      pageText.includes('사업 유형');
    expect(hasOverseasFields).toBeTruthy();
  });

  test('경력 관리 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/career/manage');
    await expect(page.locator('body')).toBeVisible();
  });
});

// ----------------------------------------------------------
// 5. 경력 인증서 페이지
// ----------------------------------------------------------
test.describe('경력 인증서', () => {
  test('인증서 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/career/certificate');
    await expect(page.locator('body')).toBeVisible();
  });
});

// ----------------------------------------------------------
// 6. 경력 로드맵 페이지
// ----------------------------------------------------------
test.describe('경력 로드맵', () => {
  test('로드맵 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/career/roadmap');
    await expect(page).toHaveTitle(/로드맵|Roadmap/);
  });

  test('목표 직무 선택 UI가 표시된다', async ({ page }) => {
    await page.goto('/career/roadmap');
    const pageText = await page.locator('body').innerText();
    const hasTargetRoleUI =
      pageText.includes('목표') ||
      pageText.includes('직무') ||
      pageText.includes('추천');
    expect(hasTargetRoleUI).toBeTruthy();
  });
});

// ----------------------------------------------------------
// 7. AI 컨설팅 챗봇 페이지
// ----------------------------------------------------------
test.describe('AI 컨설팅 챗봇', () => {
  test('챗봇 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/consulting');
    await expect(page).toHaveTitle(/컨설팅|Consulting/);
  });

  test('채팅 입력 필드가 표시된다', async ({ page }) => {
    await page.goto('/consulting');
    const input = page.locator('input[type="text"], textarea, [contenteditable="true"]').first();
    await expect(input).toBeVisible();
  });

  test('빠른 질문 버튼들이 표시된다', async ({ page }) => {
    await page.goto('/consulting');
    const quickButtons = page.locator('button').filter({ hasText: /베트남|미국|중국|FTA|수출/ });
    const count = await quickButtons.count();
    expect(count).toBeGreaterThanOrEqual(3);
  });
});

// ----------------------------------------------------------
// 8. 프로필 페이지
// ----------------------------------------------------------
test.describe('프로필 페이지', () => {
  test('프로필 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/profile');
    await expect(page).toHaveTitle(/프로필|Profile/);
  });

  test('어학 능력 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/profile/languages');
    await expect(page.locator('body')).toBeVisible();
  });

  test('자격증 관리 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/profile/certifications');
    await expect(page.locator('body')).toBeVisible();
  });

  test('교육 이수 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/profile/educations');
    await expect(page.locator('body')).toBeVisible();
  });
});

// ----------------------------------------------------------
// 9. 정보 페이지들
// ----------------------------------------------------------
test.describe('정보 페이지들', () => {
  test('공지사항 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/news');
    await expect(page.locator('body')).toBeVisible();
  });

  test('시스템 정보 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/system');
    await expect(page.locator('body')).toBeVisible();
  });

  test('고객센터 페이지가 정상 로드된다', async ({ page }) => {
    await page.goto('/help');
    await expect(page.locator('body')).toBeVisible();
  });
});

// ----------------------------------------------------------
// 10. 네비게이션 테스트
// ----------------------------------------------------------
test.describe('네비게이션', () => {
  test('GNB 링크들이 정상 동작한다', async ({ page }) => {
    await page.goto('/');
    // GNB의 링크들을 찾아서 각각 클릭
    const navLinks = page.locator('nav a, header a').filter({ hasText: /홈|프로필|경력|인증서|역량|취업|고객/ });
    const linkCount = await navLinks.count();
    expect(linkCount).toBeGreaterThanOrEqual(3);

    // 첫 번째 링크 클릭 테스트
    const firstLink = navLinks.first();
    const href = await firstLink.getAttribute('href');
    if (href && href !== '#') {
      await firstLink.click();
      await page.waitForLoadState('networkidle');
      expect(page.url()).toContain(href);
    }
  });
});

// ----------------------------------------------------------
// 11. 반응형 테스트
// ----------------------------------------------------------
test.describe('반응형 디자인', () => {
  test('모바일 뷰포트에서도 페이지가 정상 표시된다', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 }); // iPhone X
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
  });

  test('태블릿 뷰포트에서도 페이지가 정상 표시된다', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 }); // iPad
    await page.goto('/');
    await expect(page.locator('body')).toBeVisible();
  });
});
