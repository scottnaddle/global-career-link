-- Global Career Link — 데모 계정 시드 데이터
-- Auth 계정 UUID 기준:
--   minjun@gcl.kr  → 68554fcb-c0bd-486c-95fc-a2018e72a883
--   hr@company.kr  → d4056277-61e6-4db6-8736-5a5167fdb56e
--   admin@gcl.kr   → a25bf00f-ebf8-42e9-822b-61853340dad7

-- =============================================
-- 1. 일반 사용자 프로필 — 김민준
-- =============================================
INSERT INTO public.user_profiles (id, user_type, name, phone, nationality, email_verified, status, linkedin_url, available_for_consulting, total_overseas_exp_months, preferred_regions, preferred_industries)
SELECT '68554fcb-c0bd-486c-95fc-a2018e72a883', 'individual', '김민준', '010-1234-5678', '대한민국', TRUE, 'active', 'https://linkedin.com/in/minjun', TRUE, 48, '["동남아", "베트남", "인도네시아"]', '["IT", "소비재", "화장품"]'
WHERE NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE id = '68554fcb-c0bd-486c-95fc-a2018e72a883');

-- 어학 능력
INSERT INTO public.language_skills (user_id, language, test_name, score, grade, acquisition_date)
VALUES
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '영어', 'TOEIC', '950', NULL, '2024-03-15'),
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '베트남어', 'OPIc', 'IH', NULL, '2023-08-20'),
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '중국어', 'HSK', '5급', '5', '2022-12-01')
ON CONFLICT DO NOTHING;

-- 자격증
INSERT INTO public.certifications (user_id, name, issuing_organization, category, acquisition_date)
VALUES
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '국제무역사 1급', '한국무역협회', 'trade_practice', '2023-06-30'),
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', 'CITP', '국제무역협회', 'global_business', '2024-02-15')
ON CONFLICT DO NOTHING;

-- 경력
INSERT INTO public.careers (user_id, company_name, start_date, end_date, position, department, job_category, job_description, target_countries, target_regions, industry_sectors, overseas_business_types, key_achievements, roles, status)
VALUES
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '글로벌전자㈜', '2020-03-01', '2024-12-31', '해외영업팀 과장', '해외사업본부', 'management', '동남아 시장 대상 IT 솔루션 수출 영업 및 현지 파트너 관리', '["베트남", "인도네시아", "태국", "필리핀"]', '["동남아"]', '["IT", "소비재"]', '["export", "overseas_subsidiary"]', '연간 500만불 수출 계약 체결, 베트남 현지법인 설립 주도, 3개국 신규 바이어 15개사 발굴', '["pm", "negotiator", "marketing"]', 'approved'),
  ('68554fcb-c0bd-486c-95fc-a2018e72a883', '코리아뷰티㈜', '2018-01-01', '2020-02-28', '해외마케팅 대리', '수출팀', 'consulting', 'K-뷰티 제품의 중국 및 동남아 시장 진출 마케팅 전략 수립', '["중국", "베트남"]', '["중국", "동남아"]', '["화장품"]', '["export"]', '중국 온라인 채널 월매출 300% 성장, 베트남 대형 유통사 2개사 입점 성공', '["marketing", "logistics"]', 'approved')
ON CONFLICT DO NOTHING;

-- =============================================
-- 2. 기업 사용자 프로필 — 최팀장
-- =============================================
INSERT INTO public.user_profiles (id, user_type, name, phone, nationality, email_verified, status, company_name, business_number, company_size, preferred_regions, preferred_industries)
SELECT 'd4056277-61e6-4db6-8736-5a5167fdb56e', 'corporate', '최팀장', '010-5678-1234', '대한민국', TRUE, 'active', '글로벌테크㈜', '123-45-67890', 'medium', '["중동", "동남아"]', '["에너지", "플랜트"]'
WHERE NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE id = 'd4056277-61e6-4db6-8736-5a5167fdb56e');

-- =============================================
-- 3. 관리자 프로필 — 김관리
-- =============================================
INSERT INTO public.user_profiles (id, user_type, name, email_verified, status, company_name)
SELECT 'a25bf00f-ebf8-42e9-822b-61853340dad7', 'corporate', '김관리', TRUE, 'active', 'Global Career Link'
WHERE NOT EXISTS (SELECT 1 FROM public.user_profiles WHERE id = 'a25bf00f-ebf8-42e9-822b-61853340dad7');
