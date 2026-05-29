-- Global Career Link (해외사업 전문가 경력 인증 서비스) 마이그레이션
-- 기존 KOSA 스타일 스키마 → 해외사업 전문가 중심으로 전환

-- vector 확장 활성화 (RAG knowledge_base용)
CREATE EXTENSION IF NOT EXISTS vector;

-- =============================================
-- 1. 기존 테이블 확장: user_profiles
-- =============================================

-- 해외사업 전문가 추가 정보
ALTER TABLE public.user_profiles 
  ADD COLUMN IF NOT EXISTS nationality TEXT,
  ADD COLUMN IF NOT EXISTS linkedin_url TEXT,
  ADD COLUMN IF NOT EXISTS portfolio_url TEXT,
  ADD COLUMN IF NOT EXISTS available_for_consulting BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS total_overseas_exp_months INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS preferred_regions JSONB DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS preferred_industries JSONB DEFAULT '[]';

-- =============================================
-- 2. 어학 능력 테이블
-- =============================================
CREATE TABLE IF NOT EXISTS public.language_skills (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    language TEXT NOT NULL,
    test_name TEXT NOT NULL, -- TOEIC, TOEFL, OPIC, HSK, JLPT, DELF 등
    score TEXT,
    grade TEXT,
    acquisition_date DATE,
    certificate_file_path TEXT,
    is_native BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_language_skills_user_id ON public.language_skills(user_id);

-- =============================================
-- 3. 해외사업 경력 (기존 careers 테이블 대체 개념, 별도 확장)
-- =============================================

-- 경력에 해외사업 관련 필드 확장을 위한 별도 마이그레이션
ALTER TABLE public.careers
  ADD COLUMN IF NOT EXISTS overseas_business_types JSONB DEFAULT '[]', -- ['export', 'import', 'license', 'joint_venture', 'overseas_subsidiary', 'consulting']
  ADD COLUMN IF NOT EXISTS target_countries JSONB DEFAULT '[]', -- 진출 국가 배열
  ADD COLUMN IF NOT EXISTS target_regions JSONB DEFAULT '[]', -- 진출 지역 배열
  ADD COLUMN IF NOT EXISTS industry_sectors JSONB DEFAULT '[]', -- 산업 분야
  ADD COLUMN IF NOT EXISTS contract_amount BIGINT, -- 계약 금액
  ADD COLUMN IF NOT EXISTS contract_currency TEXT, -- 계약 통화
  ADD COLUMN IF NOT EXISTS key_achievements TEXT, -- 정량/정성 성과 자유 기술
  ADD COLUMN IF NOT EXISTS roles JSONB DEFAULT '[]', -- 수행 역할 배열 ['pm', 'negotiator', 'marketing', 'legal', 'logistics']
  ADD COLUMN IF NOT EXISTS competencies JSONB DEFAULT '[]'; -- AI 추출 역량 태그 저장

-- =============================================
-- 4. 자격증 테이블 (해외사업 특화)
-- =============================================
CREATE TABLE IF NOT EXISTS public.certifications (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    name TEXT NOT NULL,
    issuing_organization TEXT NOT NULL,
    category TEXT CHECK (category IN (
        'trade_practice',        -- 무역실무 (국제무역사, 무역영어 등)
        'global_business',       -- 국제경영 (CITP, EIC 등)
        'project_management',    -- 프로젝트 관리 (PMP, PRINCE2 등)
        'language',              -- 어학
        'legal_compliance',      -- 법무/컴플라이언스
        'industry_specific',     -- 산업별 전문
        'finance_tax',           -- 재무/세무
        'other'
    )) NOT NULL,
    certificate_number TEXT,
    acquisition_date DATE NOT NULL,
    expiry_date DATE,
    certificate_file_path TEXT,
    status TEXT CHECK (status IN ('active', 'expired', 'revoked')) DEFAULT 'active',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_certifications_user_id ON public.certifications(user_id);
CREATE INDEX IF NOT EXISTS idx_certifications_category ON public.certifications(category);

-- =============================================
-- 5. 교육 이수 내역 테이블
-- =============================================
CREATE TABLE IF NOT EXISTS public.educations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    institution_name TEXT NOT NULL, -- KOTRA 아카데미, 무역아카데미 등
    program_name TEXT NOT NULL,
    program_type TEXT CHECK (program_type IN (
        'degree',                  -- 학위
        'certificate_course',      -- 자격증 과정
        'professional_training',   -- 전문 교육
        'language_course',         -- 어학 교육
        'workshop',                -- 워크숍
        'seminar',                 -- 세미나
        'online_course'            -- 온라인 과정
    )) NOT NULL,
    start_date DATE,
    end_date DATE,
    duration_hours INTEGER,
    completion_status TEXT CHECK (completion_status IN ('completed', 'in_progress', 'dropped')) DEFAULT 'completed',
    certificate_file_path TEXT,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_educations_user_id ON public.educations(user_id);
CREATE INDEX IF NOT EXISTS idx_educations_institution ON public.educations(institution_name);

-- =============================================
-- 6. AI 역량 분석 결과 테이블
-- =============================================
CREATE TABLE IF NOT EXISTS public.competency_analyses (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    analysis_type TEXT CHECK (analysis_type IN ('auto_extract', 'manual_review', 'periodic')) NOT NULL DEFAULT 'auto_extract',
    
    -- 역량 맵 (JSON)
    regional_expertise JSONB DEFAULT '[]',       -- [{region: 'Southeast Asia', level: 'expert', keywords: [...]}]
    industry_expertise JSONB DEFAULT '[]',        -- [{industry: 'IT', level: 'intermediate', keywords: [...]}]
    functional_skills JSONB DEFAULT '[]',          -- [{skill: 'Contract Negotation', level: 'advanced', keywords: [...]}]
    soft_skills JSONB DEFAULT '[]',                -- [{skill: 'Cross-cultural Communication', level: 'advanced'}]
    
    -- AI 추천 (Tier 2 기능)
    recommended_career_paths JSONB DEFAULT '[]',   -- AI 추천 경력 경로
    skill_gaps JSONB DEFAULT '[]',                 -- 역량 갭 분석
    recommended_certifications JSONB DEFAULT '[]', -- 추천 자격증
    recommended_educations JSONB DEFAULT '[]',     -- 추천 교육
    
    overall_score DECIMAL(5,2),                    -- 종합 역량 점수 (0-100)
    analysis_summary TEXT,                         -- AI 분석 요약
    
    analyzed_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_competency_analyses_user_id ON public.competency_analyses(user_id);
CREATE INDEX IF NOT EXISTS idx_competency_analyses_type ON public.competency_analyses(analysis_type);

-- =============================================
-- 7. 멘토링/네트워킹 테이블
-- =============================================
CREATE TABLE IF NOT EXISTS public.mentor_connections (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    mentee_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    mentor_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    status TEXT CHECK (status IN ('pending', 'active', 'completed', 'cancelled')) DEFAULT 'pending',
    request_message TEXT,
    focus_areas JSONB DEFAULT '[]',
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(mentee_id, mentor_id)
);

CREATE INDEX IF NOT EXISTS idx_mentor_connections_mentee ON public.mentor_connections(mentee_id);
CREATE INDEX IF NOT EXISTS idx_mentor_connections_mentor ON public.mentor_connections(mentor_id);

-- =============================================
-- 8. AI 챗봇 대화 로그
-- =============================================
CREATE TABLE IF NOT EXISTS public.chatbot_conversations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
    session_id TEXT NOT NULL,
    query TEXT NOT NULL,
    response TEXT NOT NULL,
    sources JSONB DEFAULT '[]', -- 참고 출처 리스트
    feedback TEXT CHECK (feedback IN ('helpful', 'not_helpful', 'inaccurate')),
    tokens_used INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_chatbot_user_id ON public.chatbot_conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_chatbot_session ON public.chatbot_conversations(session_id);

-- =============================================
-- 9. 기업 회원 전용 인재 검색 로그
-- =============================================
CREATE TABLE IF NOT EXISTS public.talent_search_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    company_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE NOT NULL,
    search_criteria JSONB NOT NULL,
    result_count INTEGER DEFAULT 0,
    contact_requests JSONB DEFAULT '[]',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_talent_search_company ON public.talent_search_logs(company_id);

-- =============================================
-- 10. 글로벌 비즈니스 지식 베이스 (RAG용)
-- =============================================
CREATE TABLE IF NOT EXISTS public.knowledge_base (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    source TEXT NOT NULL, -- 'KOTRA', 'customs', 'law', 'report', 'news'
    category TEXT NOT NULL, -- 'market_report', 'regulation', 'tax', 'trade_procedure', 'investment_guide'
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    source_url TEXT,
    country TEXT,
    region TEXT,
    industry TEXT,
    embedding vector(1536), -- OpenAI ada-002 임베딩
    published_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_knowledge_base_source ON public.knowledge_base(source);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_category ON public.knowledge_base(category);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_country ON public.knowledge_base(country);
CREATE INDEX IF NOT EXISTS idx_knowledge_base_embedding ON public.knowledge_base 
  USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- =============================================
-- 11. 인증서 고급 기능
-- =============================================
ALTER TABLE public.certificates
  ADD COLUMN IF NOT EXISTS qr_code TEXT,
  ADD COLUMN IF NOT EXISTS verification_url TEXT,
  ADD COLUMN IF NOT EXISTS is_revoked BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_certificates_verification ON public.certificates(certificate_number);

-- =============================================
-- 12. 인덱스 추가
-- =============================================
-- careers 필드용 인덱스
CREATE INDEX IF NOT EXISTS idx_careers_countries ON public.careers USING GIN (target_countries);
CREATE INDEX IF NOT EXISTS idx_careers_regions ON public.careers USING GIN (target_regions);
CREATE INDEX IF NOT EXISTS idx_careers_industries ON public.careers USING GIN (industry_sectors);
CREATE INDEX IF NOT EXISTS idx_careers_business_types ON public.careers USING GIN (overseas_business_types);

-- =============================================
-- 13. updated_at 트리거 (신규 테이블)
-- =============================================
-- 13. updated_at 트리거 (신규 테이블)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_language_skills_updated_at') THEN
    CREATE TRIGGER update_language_skills_updated_at
      BEFORE UPDATE ON public.language_skills
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_certifications_updated_at') THEN
    CREATE TRIGGER update_certifications_updated_at
      BEFORE UPDATE ON public.certifications
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_educations_updated_at') THEN
    CREATE TRIGGER update_educations_updated_at
      BEFORE UPDATE ON public.educations
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_mentor_connections_updated_at') THEN
    CREATE TRIGGER update_mentor_connections_updated_at
      BEFORE UPDATE ON public.mentor_connections
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- =============================================
-- 14. 기본 시스템 설정 추가
-- =============================================
INSERT INTO public.system_settings (setting_key, setting_value, description)
SELECT * FROM (VALUES
    ('consulting_fee_rate', '15', '컨설팅 수수료율 (%)'),
    ('premium_subscription_monthly', '29900', '프리미엄 월 구독료'),
    ('premium_subscription_yearly', '299000', '프리미엄 연 구독료'),
    ('enterprise_search_monthly', '500000', '기업 인재검색 월 구독료'),
    ('certificate_verification_url', 'https://gcl.sw.or.kr/verify', '인증서 진위확인 URL'),
    ('ai_analysis_max_retries', '3', 'AI 분석 최대 재시도 횟수')
) AS v(k, v, d)
WHERE NOT EXISTS (SELECT 1 FROM public.system_settings WHERE setting_key = v.k);
