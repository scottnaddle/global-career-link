-- ============================================================
-- Global Career Link — 데모 계정 시드 데이터
-- Supabase SQL 에디터에서 실행하여 데모 계정 생성
-- ============================================================

-- 주의: 실제 Auth 계정은 Supabase 대시보드에서 생성해야 합니다.
-- 아래 user_profiles는 Auth.users 테이블에 사용자가 생성된 후에 insert 가능합니다.

-- ============================================================
-- 1. 일반 사용자 (해외사업 전문가) — 김민준
-- ============================================================
-- Auth 계정: minjun@gcl.kr / password: demo1234
-- (Supabase 대시보드 > Authentication > Users 에서 생성 필요)

INSERT INTO public.user_profiles (id, user_type, name, phone, nationality, email_verified, status, linkedin_url, available_for_consulting, total_overseas_exp_months, preferred_regions, preferred_industries)
VALUES (
  '00000000-0000-0000-0000-000000000001', -- Auth.users의 id와 동일하게 설정
  'individual',
  '김민준',
  '010-1234-5678',
  '대한민국',
  TRUE,
  'active',
  'https://linkedin.com/in/minjun',
  TRUE,
  48,
  '["동남아", "베트남", "인도네시아"]',
  '["IT", "소비재", "화장품"]'
)
ON CONFLICT (id) DO NOTHING;

-- 어학 능력
INSERT INTO public.language_skills (user_id, language, test_name, score, grade, acquisition_date)
VALUES
  ('00000000-0000-0000-0000-000000000001', '영어', 'TOEIC', '950', NULL, '2024-03-15'),
  ('00000000-0000-0000-0000-000000000001', '베트남어', 'OPIc', 'IH', NULL, '2023-08-20'),
  ('00000000-0000-0000-0000-000000000001', '중국어', 'HSK', '5급', '5', '2022-12-01');

-- 자격증
INSERT INTO public.certifications (user_id, name, issuing_organization, category, acquisition_date)
VALUES
  ('00000000-0000-0000-0000-000000000001', '국제무역사 1급', '한국무역협회', 'trade_practice', '2023-06-30'),
  ('00000000-0000-0000-0000-000000000001', 'CITP (Certified International Trade Professional)', '국제무역협회', 'global_business', '2024-02-15');

-- 경력 데이터 (해외사업 경력)
INSERT INTO public.careers (user_id, company_name, start_date, end_date, position, department, job_category, job_description, target_countries, target_regions, industry_sectors, overseas_business_types, key_achievements, roles, status)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    '글로벌전자㈜',
    '2020-03-01',
    '2024-12-31',
    '해외영업팀 과장',
    '해외사업본부',
    'management',
    '동남아 시장 대상 IT 솔루션 수출 영업 및 현지 파트너 관리',
    '["베트남", "인도네시아", "태국", "필리핀"]',
    '["동남아"]',
    '["IT", "소비재"]',
    '["export", "overseas_subsidiary"]',
    '연간 500만불 수출 계약 체결, 베트남 현지법인 설립 주도, 3개국 신규 바이어 15개사 발굴',
    '["pm", "negotiator", "marketing"]',
    'approved'
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    '코리아뷰티㈜',
    '2018-01-01',
    '2020-02-28',
    '해외마케팅 대리',
    '수출팀',
    'consulting',
    'K-뷰티 제품의 중국 및 동남아 시장 진출 마케팅 전략 수립',
    '["중국", "베트남"]',
    '["중국", "동남아"]',
    '["화장품"]',
    '["export"]',
    '중국 온라인 채널 월매출 300% 성장, 베트남 대형 유통사 2개사 입점 성공',
    '["marketing", "logistics"]',
    'approved'
  );

-- ============================================================
-- 2. 기업 사용자 (인사담당자) — 최팀장
-- ============================================================
-- Auth 계정: hr@company.kr / password: demo1234

INSERT INTO public.user_profiles (id, user_type, name, phone, nationality, email_verified, status, company_name, business_number, company_address, representative_name, company_size, preferred_regions, preferred_industries)
VALUES (
  '00000000-0000-0000-0000-000000000002',
  'corporate',
  '최팀장',
  '010-5678-1234',
  '대한민국',
  TRUE,
  'active',
  '글로벌테크㈜',
  '123-45-67890',
  '서울특별시 강남구 테헤란로 456',
  '박대표',
  'medium',
  '["중동", "동남아"]',
  '["에너지", "플랜트"]'
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- 3. 관리자 — 김관리
-- ============================================================
-- Auth 계정: admin@gcl.kr / password: admin1234

INSERT INTO public.user_profiles (id, user_type, name, email_verified, status, company_name)
VALUES (
  '00000000-0000-0000-0000-000000000003',
  'corporate',
  '김관리',
  TRUE,
  'active',
  'Global Career Link'
)
ON CONFLICT (id) DO NOTHING;
