// ============================================================
// RAG 기반 글로벌 비즈니스 컨설팅 챗봇
// 해외사업 관련 질문에 신뢰할 수 있는 정보 기반 답변 제공
// 현재는 규칙 기반 FAQ 매칭 / 향후 RAG(벡터 검색 + LLM)로 확장
// ============================================================

import {
  ChatbotResponse,
  ConsultingChatbot,
  FAQEntry,
  FAQMatchResult,
  SourceInfo,
  AIServiceError,
} from './types';

// -----------------------------------------------------------
// FAQ 지식 베이스 (최소 20개 질문-답변 쌍)
// 카테고리: 수출, 법인설립, FTA, 지재권, 계약, M&A, 물류, 인증
// -----------------------------------------------------------

const FAQ_KNOWLEDGE_BASE: FAQEntry[] = [
  // ===== 수출 =====
  {
    question: '베트남 화장품 수출 절차는 어떻게 되나요?',
    answer:
      '베트남으로 화장품을 수출하려면 다음 절차를 따라야 합니다:\n\n' +
      '1. 수출 계약 체결: 바이어와의 계약서에 제품 사양, 가격, 인코텀즈, 결제 조건 명시\n' +
      '2. 화장품 성분등록 (CFS): 베트남 보건부 산하 약국청(DAV)에 제품 성분 정보 등록\n' +
      '3. 수출 신고: 관세청 전자통관시스템(UNI-PASS)을 통해 수출 신고\n' +
      '4. 통관 서류 준비: 인보이스, 패킹리스트, 원산지증명서(CO), B/L, C/O\n' +
      '5. 현지 통관: 베트남 측 수입자가 세관 신고 및 관세 납부\n' +
      '6. 유통 허가: 베트남 보건부 제품 공고 번호(PCB Number) 취득 필요\n\n' +
      '※ 한국-베트남 FTA(2021년 발효)로 대부분의 화장품 품목에 대한 관세가 철폐되었습니다.',
    category: '수출',
    sources: [
      { title: 'KOTRA 해외시장뉴스 - 베트남 화장품 시장 동향', url: 'https://www.kotra.or.kr', organization: 'KOTRA' },
      { title: '관세청 무역통계 정보', organization: '관세청' },
    ],
    relatedQuestions: [
      '베트남 화장품 수입 시 필요한 인증은?',
      '한-베트남 FTA 화장품 관세율은?',
      '화장품 수출 시 필요 서류 목록',
    ],
  },
  {
    question: '중국 소비재 수출 시 필요한 인증은 무엇인가요?',
    answer:
      '중국 소비재 수출 시 주요 필요 인증은 다음과 같습니다:\n\n' +
      '1. CCC 인증 (China Compulsory Certification): 전자제품, 장난감 등 17개 필수 품목\n' +
      '2. CFDA 등록: 화장품, 의료기기, 식품 등의 경우 중국 국가약품감독관리국 등록 필수\n' +
      '3. GB 표준 인증: 중국 국가표준(GB)에 적합해야 통관 가능\n' +
      '4. 라벨 규정 준수: 중국어 라벨 필수, 원산지, 성분, 제조일자 등 포함\n' +
      '5. 식품안전법: 식품 수출 시 CIQ(중국검사검역) 통과 필요\n\n' +
      '※ 2022년부터 시행된 중국의 「수입소비재 모니터링 제도」를 사전에 확인하세요.',
    category: '수출',
    sources: [
      { title: '중국 CCC 인증 가이드', organization: '한국인증시험연구소' },
      { title: 'KOTRA 중국 수출 가이드', url: 'https://www.kotra.or.kr', organization: 'KOTRA' },
    ],
    relatedQuestions: [
      '중국 CCC 인증 취득 기간과 비용은?',
      '중국 GB 표준과 KS 표준의 차이',
      '중국 화장품 CFDA 등록 절차',
    ],
  },
  {
    question: '미국으로 식품 수출 시 FDA 요구사항은?',
    answer:
      '미국 식품 수출 시 FDA(Food and Drug Administration) 요구사항은 다음과 같습니다:\n\n' +
      '1. FDA 시설 등록: 매년 FDA에 수출 시설(제조공장) 등록 필수\n' +
      '2. FCE(식품관리등록번호) 취득: 미국 식품 수출을 위한 필수 등록\n' +
      '3. FSMA(식품안전현대화법) 준수: 예방통제, 공급망 검증, 사전통지 의무\n' +
      '4. 라벨 규정: 영양성분표(Nutrition Facts), 알레르기 표시, 성분 목록 필수\n' +
      '5. FDA 사전통지(Prior Notice): 수입 5일전~도착 전 FDA에 통지\n' +
      '6. HACCP 인증: 수산물, 주스 등 특정 품목은 HACCP 필수\n\n' +
      '※ FDA는 현지 실사(Establishment Inspection)를 실시할 수 있습니다.',
    category: '수출',
    sources: [
      { title: 'FDA Food Facility Registration', url: 'https://www.fda.gov/food', organization: 'FDA' },
      { title: '한국식품안전관리인증원 해외진출 지원', organization: 'HACCP인증원' },
    ],
    relatedQuestions: [
      'FDA 시설 등록 절차와 비용',
      '미국 FSMA 예방통제 규정 상세',
      '미국 식품 라벨 규정 체크리스트',
    ],
  },
  {
    question: 'EU 수출 시 CE 마킹이 필요한 제품은?',
    answer:
      'CE 마킹(Conformité Européenne)은 유럽경제지역(EEA)에서 판매되는 제품이 EU 안전·보건·환경 요구사항을 충족함을 의미합니다.\n\n' +
      'CE 마킹이 필요한 주요 제품군:\n' +
      '- 전자기기 (EMC 지침, 저전압 지침)\n' +
      '- 완구 (Toy Safety Directive)\n' +
      '- 건축자재 (CPR)\n' +
      '- 의료기기 (MDR)\n' +
      '- 개인보호장비 (PPE)\n' +
      '- 기계류 (Machinery Directive)\n' +
      '- 가스기기 (Gas Appliances Directive)\n\n' +
      '절차:\n' +
      '1. 해당 EU 지침(Directive) 및 조화규격(hEN) 확인\n' +
      '2. 적합성 평가(Notified Body 평가 필요 여부 확인)\n' +
      '3. 기술 문서(Technical File) 작성\n' +
      '4. EU 적합성 선언서(DoC) 작성\n' +
      '5. CE 마킹 부착\n\n' +
      '※ 인증 필요 여부는 제품군과 사용 목적에 따라 다르므로 사전 전문가 상담 권장.',
    category: '수출',
    sources: [
      { title: 'EU CE Marking Guidance', url: 'https://ec.europa.eu/growth/single-market/ce-marking_en', organization: 'European Commission' },
      { title: '한국기계전기전자시험연구원(KTC) CE 인증 안내', organization: 'KTC' },
    ],
    relatedQuestions: [
      'CE 마킹과 UKCA 마킹의 차이',
      'EU Notified Body 리스트 확인 방법',
      'CE 마킹 기술 문서 작성 가이드',
    ],
  },

  // ===== 법인설립 =====
  {
    question: '미국 법인 설립 방법과 절차는?',
    answer:
      '미국 법인 설립은 주(State) 단위로 이루어지며, 일반적으로 델라웨어주나 와이오밍주가 외국인 투자자에게 인기가 있습니다.\n\n' +
      '주요 절차:\n' +
      '1. 법인 유형 선택: C-Corp(주식회사) 또는 LLC(유한책임회사)\n' +
      '2. 설립 주 선택: 델라웨어(법인세 혜택+법적 안정성), 캘리포니아(시장 접근성), 텍사스(주요 활동지)\n' +
      '3. 법인명 등록: 각 주의 기업부(Secretary of State)에 법인명 확인\n' +
      '4. 정관(Articles of Incorporation/Organization) 제출\n' +
      '5. EIN(고용주 식별번호) 취득: IRS에 SS-4 양식 제출\n' +
      '6. BOI(실소유주 정보) 신고: 2024년 시행된 Corporate Transparency Act에 따라 FinCEN에 보고\n' +
      '7. 주 세무국 등록: 영업세(Sales Tax) 및 고용세 등록\n' +
      '8. 사업자 은행 계좌 개설: EIN과 정관 필요\n\n' +
      '※ 미국 법인은 한국과 달리 주 단위 규제가 매우 다르므로 현지 전문가(변호사/회계사) 선임을 강력히 권장합니다.',
    category: '법인설립',
    sources: [
      { title: 'US Small Business Administration - Business Guide', url: 'https://www.sba.gov/business-guide', organization: 'SBA' },
      { title: 'KOTRA 미국 법인 설립 가이드', organization: 'KOTRA' },
    ],
    relatedQuestions: [
      '델라웨어와 와이오밍 LLC 비교',
      '미국 법인 설립 시 필요한 서류',
      '미국 법인의 한국 세무 신고 의무',
    ],
  },
  {
    question: '베트남 현지 법인 설립 절차와 조건은?',
    answer:
      '베트남에서 외국인 투자자의 법인 설립 절차는 다음과 같습니다:\n\n' +
      '1. 투자 등록증(IRC, Investment Registration Certificate) 취득\n' +
      '   - 투자 프로젝트 승인 필수 (베트남 투자법)\n' +
      '   - 처리 기간: 약 15~30일\n' +
      '2. 기업 등록증(ERC, Enterprise Registration Certificate) 취득\n' +
      '   - IRC 취득 후 기업 설립 등록\n' +
      '   - 처리 기간: 약 3~7일\n' +
      '3. 법인 인감 제작 및 등록\n' +
      '4. 은행 계좌 개설 (투자 자본 계좌 & 운영 계좌)\n' +
      '5. 세무 등록 및 법인 등기 완료\n\n' +
      '필요 조건:\n' +
      '- 최소 자본금: 업종에 따라 상이 (제조업: 일반적으로 3~5억 VND 이상)\n' +
      '- 외국인 지분율: 대부분 100% 외국인 소유 가능 (일부 제한 업종 제외)\n' +
      '- 사무실 임대 계약 필요\n' +
      '- 현지 법인 대표이사/법정대리인 필요\n\n' +
      '※ 베트남은 외국인 투자 진입 장벽이 낮은 편이나, 현지 법률 환경 변화에 주의해야 합니다.',
    category: '법인설립',
    sources: [
      { title: 'KOTRA 베트남 법인 설립 가이드', url: 'https://www.kotra.or.kr', organization: 'KOTRA' },
      { title: '베트남 투자법 (2020년 개정)', organization: '베트남 정부' },
    ],
    relatedQuestions: [
      '베트남 100% 외국인 소유 가능 업종',
      '베트남 법인 설립 비용 개요',
      '베트남 법인의 한국인 주재원 비자',
    ],
  },
  {
    question: '인도네시아 진출 시 외국인 투자 제한 업종은?',
    answer:
      '인도네시아는 「네거티브 투자 리스트」(DNI, Daftar Negatif Investasi)를 통해 외국인 투자가 제한되는 업종을 규정하고 있습니다.\n\n' +
      '주요 투자 제한/금지 업종 (2021년 개정 기준):\n\n' +
      '[완전 금지 업종]\n' +
      '- 마약 및 불법 약물\n' +
      '- 도박 및 카지노\n' +
      '- 멸종위기 어업\n' +
      '- 산호초 수집\n' +
      '- 화학 무기 제조\n\n' +
      '[외국인 지분 제한 업종 (대표)]\n' +
      '- 유통/물류: 67%까지 허용\n' +
      '- 고등교육: 49%까지 허용\n' +
      '- 전력 설비: 95%까지 허용\n' +
      '- 전기통신: 65%까지 허용\n' +
      '- 관광/호텔: 67%까지 허용\n\n' +
      '※ 2021년 「일자리 창출법」(Omnibus Law) 시행으로 많은 업종의 제한이 완화되었습니다.\n' +
      '※ PT PMA(외국인 투자 법인) 설립 시 BKPM(투자조정청)의 승인이 필요합니다.',
    category: '법인설립',
    sources: [
      { title: 'BKPM Indonesia Investment Guide', url: 'https://www.bkpm.go.id', organization: 'BKPM' },
      { title: '대인도네시아 대한무역투자진흥공사', organization: 'KOTRA 자카르타 무역관' },
    ],
    relatedQuestions: [
      '인도네시아 PT PMA 설립 절차',
      '인도네시아 옴니버스 법의 주요 내용',
      '인도네시아 취업 비자 종류와 요건',
    ],
  },

  // ===== FTA/관세 =====
  {
    question: 'FTA 원산지 증명 방법과 유의사항은?',
    answer:
      'FTA 원산지 증명은 크게 「기관 발급」과 「자율 발급」 두 가지 방식이 있습니다.\n\n' +
      '1. 기관 발급 방식\n' +
      '   - 발급 기관: 세관, 상공회의소, 자유무역협회 등\n' +
      '   - 필요 서류: 원산지소명서, 제조공정도, BOM, 구매명세서 등\n' +
      '   - 처리 기간: 보통 1~3일\n\n' +
      '2. 자율 발급 방식 (한-EU FTA, 한-미 FTA, 한-ASEAN FTA 등)\n' +
      '   - 수출자가 자체적으로 원산지증명서 발급\n' +
      '   - 사전에 인증수출자(Approved Exporter) 등록 필요 (일부 FTA)\n' +
      '   - 발급 번호 체계: 제조자 또는 수출자 번호 활용\n\n' +
      '유의사항:\n' +
      '- 원산지 결정 기준 확인: 완전생산기준, 세번변경기준, 부가가치기준, 가공공정기준\n' +
      '- 협정별 상이한 기준 반드시 확인 (예: 한-미 FTA는 세번변경기준 우선)\n' +
      '- 원산지증명서 발급 후 12개월 이내 사용 가능 (협정별 상이)\n' +
      '- 사후 검증 대비 5년간 증빙서류 보관 필수\n' +
      '- 허위 발급 시 과징금 및 관세 추징 등 불이익 발생\n\n' +
      '※ 원산지 관리 자동화 시스템(FTA System) 도입을 권장합니다.',
    category: 'FTA',
    sources: [
      { title: '관세청 FTA 포털', url: 'https://fta.customs.go.kr', organization: '관세청' },
      { title: 'FTA 원산지관리 실무 매뉴얼', organization: '한국무역협회' },
    ],
    relatedQuestions: [
      '한-미 FTA 원산지 결정 기준',
      '원산지 사후 검증 대비 방법',
      '인증수출자 제도 설명',
    ],
  },
  {
    question: '관세 환급 제도에 대해 설명해주세요.',
    answer:
      '관세 환급(Tax Rebate/Tax Refund)은 수출용 원자재를 수입할 때 납부한 관세를 되돌려 받는 제도입니다.\n\n' +
      '주요 관세 환급 제도:\n\n' +
      '1. 수출용 원재료 관세 등 환급 특례법\n' +
      '   - 수출용 원재료 수입 시 납부한 관세, 개별소비세, 부가가치세 환급\n' +
      '   - 간이정액환급률: 품목별 정해진 환급률 적용 (중소기업 주로 이용)\n' +
      '   - 개별환급: 실제 사용 내역에 따라 개별 계산\n\n' +
      '2. 환급 신청 절차\n' +
      '   a. 수출 실적 발생\n' +
      '   b. 수입 신고 필증 및 수출 신고 필증 준비\n' +
      '   c. 환급 신청서 작성 (관세청 전자 시스템)\n' +
      '   d. 관세청 심사 후 환급금 지급\n\n' +
      '3. 주요 요건\n' +
      '   - 수출 후 1년 이내 신청 가능 (기본)\n' +
      '   - 수입 원자재가 수출 제품에 물리적으로 투입되어야 함\n' +
      '   - 대체 환급: 동일한 원재료로 다른 제품 생산 가능\n\n' +
      '4. 유의사항\n' +
      '   - FTA 활용 시 관세가 이미 면제되면 환급 불가\n' +
      '   - 부정 환급 시 가산세 및 형사 처벌 가능\n' +
      '   - 전자 시스템을 통한 환급 자동화 활용 권장\n\n' +
      '※ 2022년부터 「스마트 관세 환급 시스템」 도입으로 신청 절차가 간소화되었습니다.',
    category: 'FTA',
    sources: [
      { title: '관세청 관세환급 안내', url: 'https://www.customs.go.kr', organization: '관세청' },
      { title: '한국무역협회 관세환급 실무 가이드', organization: '한국무역협회' },
    ],
    relatedQuestions: [
      '간이정액환급률 확인 방법',
      '관세 환급과 FTA 관세 면제 관계',
      '수출용 원재료 인정 범위',
    ],
  },

  // ===== 계약 =====
  {
    question: '수출 계약서에 반드시 포함되어야 할 필수 조항은?',
    answer:
      '국제 수출 계약서에는 다음 필수 조항이 반드시 포함되어야 합니다:\n\n' +
      '1. 당사자 정보: 정확한 법인명, 주소, 대표자 (법인 등기부 기준)\n' +
      '2. 제품 명세: 제품명, 규격, 수량, 단가, 총액, 통화 종류\n' +
      '3. 인코텀즈 2020 조건: FOB, CIF, EXW 등 인도 조건 명확히 지정\n' +
      '4. 납기(Delivery Schedule): 선적일, 부분 납품 허용 여부\n' +
      '5. 결제 조건: T/T, L/C, D/P, D/A 등 + 지급 일정\n' +
      '6. 포장 및 표시 요건: 수출국 요구사항 명시\n' +
      '7. 검사 및 승인: 품질 검사 기준, 승인 절차, 검사 기관\n' +
      '8. 보증(Warranty): 품질 보증 기간, 범위, 하자 담보 책임\n' +
      '9. 클레임 및 하자 통지: 통지 기한, 절차, 반품 조건\n' +
      '10. 면책 조항(Force Majeure): 불가항력 사유 및 효력\n' +
      '11. 지식재산권: 제품 관련 특허/상표/디자인권 보호 조항\n' +
      '12. 준거법 및 분쟁 해결: 적용 법률, 중재(ICC, SIAC, KCAB) 또는 소송 관할\n' +
      '13. 비밀 유지 조항: 영업 비밀 보호\n' +
      '14. 계약 해지 조건: 해지 사유, 통지 기간, 효과\n\n' +
      '※ 계약서는 영문과 한글 이중으로 작성하고, 언어 간 충돌 시 우선 순위를 명시하세요.',
    category: '계약',
    sources: [
      { title: '국제상업회의소(ICC) 국제계약 가이드', url: 'https://iccwbo.org', organization: 'ICC' },
      { title: '한국무역협회 무역계약 실무', organization: '한국무역협회' },
    ],
    relatedQuestions: [
      '인코텀즈 2020 변경 사항',
      '국제 중재 절차 개요',
      'L/C 거래 시 유의사항',
    ],
  },
  {
    question: '해외 에이전트 계약 시 주의사항은?',
    answer:
      '해외 에이전트(대리점/판매점) 계약 체결 시 다음 사항을 반드시 확인해야 합니다:\n\n' +
      '1. 독점권 범위\n' +
      '   - 독점(exclusive) vs 비독점(non-exclusive) 명확히 구분\n' +
      '   - 지역적 범위 (국가, 도시, 특정 채널 한정 가능)\n' +
      '   - 제품 범위 (전 제품 vs 특정 라인업)\n\n' +
      '2. 수수료 및 정산\n' +
      '   - 수수료율: 일반적으로 3~10% (업종·지역별 상이)\n' +
      '   - 정산 기준: 선적 기준 vs 대금 회수 기준\n' +
      '   - 정산 주기: 월별/분기별/반기별\n\n' +
      '3. 성과 기준(KPI)\n' +
      '   - 최소 판매 목표(Minimum Sales Target) 설정\n' +
      '   - 미달 시 독점권 축소/해지 조건 명시\n' +
      '   - 시장 개발 계획 제출 의무\n\n' +
      '4. 법적 이슈\n' +
      '   - 현지 에이전트 보호법 확인 (EU, 중동, 중남미 일부 국가는 에이전트 보호 강력)\n' +
      '   - 계약 해지 시 정산금/손해배상 규정\n' +
      '   - 경업 금지 조항 (Non-compete)의 합리적 범위\n' +
      '   - 준거법 및 분쟁 해결 관할 명시\n\n' +
      '5. 기타\n' +
      '   - 비밀 유지 조항\n' +
      '   - 지식재산권 사용 권한 명시\n' +
      '   - 하자 제품 처리 및 A/S 책임\n' +
      '   - 보고 의무 (시장 정보, 경쟁사 동향 등)\n\n' +
      '※ 현지 법률 전문가의 검토를 반드시 받으세요. 특히 EU 국가와 중동 국가는 에이전트 보호법이 강력합니다.',
    category: '계약',
    sources: [
      { title: 'KOTRA 해외 에이전트 계약 가이드', organization: 'KOTRA' },
      { title: 'ICC Model Commercial Agency Contract', url: 'https://iccwbo.org', organization: 'ICC' },
    ],
    relatedQuestions: [
      '에이전트와 딜러의 법적 차이',
      'EU 에이전트 보호법 상세',
      '해외 에이전트 실사 방법',
    ],
  },

  // ===== 지재권 =====
  {
    question: '해외 지식재산권 보호 방법은?',
    answer:
      '해외에서 지식재산권(IP)을 보호하기 위한 주요 방법은 다음과 같습니다:\n\n' +
      '1. 해외 특허 출원\n' +
      '   - PCT(국제특허출원) 경로: 153개국에 동시 출원 효과\n' +
      '   - 파리 협약 경로: 우선권 주장 (1년 이내)\n' +
      '   - 국가별 직접 출원\n\n' +
      '2. 해외 상표 등록\n' +
      '   - 마드리드 시스템: 130개국에 일괄 출원 가능\n' +
      '   - 국가별 개별 출원: 주요 진출 국가는 개별 등록 권장\n' +
      '   - 선출원주의 채택 국가 (중국 등)에서는 조기 출원 필수\n\n' +
      '3. 해외 디자인 보호\n' +
      '   - 헤이그 협정: 국제 디자인 출원\n' +
      '   - 국가별 개별 출원\n\n' +
      '4. 영업 비밀 보호\n' +
      '   - 비밀 유지 계약(NDA) 필수\n' +
      '   - 현지 파트너사와의 정보 공유 시 범위 제한\n' +
      '   - 내부 정보 보호 체계 구축\n\n' +
      '5. IP 분쟁 대비\n' +
      '   - 주요 국가별 IP 법률 환경 파악\n' +
      '   - 현지 IP 법률 전문가 네트워크 구축\n' +
      '   - 세관 통관 단계에서의 IP 보호 신청 (권리 보호 신청)\n\n' +
      '※ 중국, 베트남 등은 IP 침해 위험이 높아 사전 등록과 모니터링이 특히 중요합니다.',
    category: '지재권',
    sources: [
      { title: 'WIPO IP Handbook', url: 'https://www.wipo.int', organization: 'WIPO' },
      { title: '특허청 해외 IP 보호 가이드', organization: '특허청' },
    ],
    relatedQuestions: [
      'PCT 출원 절차와 비용',
      '마드리드 시스템을 통한 해외 상표 등록',
      '중국에서 상표권 침해 대응 방법',
    ],
  },
  {
    question: '중국에서 한국 기업의 상표권 보호 전략은?',
    answer:
      '중국에서 한국 기업의 상표권 보호를 위한 핵심 전략은 다음과 같습니다:\n\n' +
      '1. 선(先)등록 원칙 대비\n' +
      '   - 중국은 선출원주의 국가로, 먼저 등록한 사람이 권리 취득\n' +
      '   - 한국 브랜드라도 중국에서 먼저 선점 등록되지 않도록 사전 등록 필수\n' +
      '   - 중국어 음차 상표, 한자 상표, 영문 상표 각각 등록 권장\n\n' +
      '2. 악의적 선등록 대응\n' +
      '   - 미등록 주지·저명 상표 증명: 한국 내 사용 실적 증빙\n' +
      '   - 이의 신청(Opposition): 상표 공고 기간(3개월) 내 이의 제기\n' +
      '   - 무효 심판: 이미 등록된 경우 CNIPA에 무효 심판 청구\n\n' +
      '3. 방어적 등록\n' +
      '   - 유사 상표 선등록 방지를 위한 계열 상표 등록\n' +
      '   - 주요 제품/서비스 분류(니스 분류) 전반 등록\n' +
      '   - 유명 상표는 중국 내 저명 상표 인정 신청 검토\n\n' +
      '4. 모니터링 및 단속\n' +
      '   - 중국 상표국(CNIPA) 상표 공고 모니터링 서비스 활용\n' +
      '   - 위조품 모니터링: 온·오프라인 단속 병행\n' +
      '   - 세관 지식재산권 보호 신청: 수출입 단계에서 차단\n\n' +
      '※ 중국 내 상표 분쟁은 한국의 3~5배 비용과 1~3년 기간이 소요되므로 사전 등록이 가장 중요합니다.',
    category: '지재권',
    sources: [
      { title: '특허청 중국 IP 보호 가이드', organization: '특허청' },
      { title: 'CNIPA(중국 국가지식산권국) 상표 정보', url: 'https://www.cnipa.gov.cn', organization: 'CNIPA' },
    ],
    relatedQuestions: [
      '중국 상표 이의 신청 절차',
      '중국에서 저명 상표 인정 기준',
      '중국 위조품 대응 전략',
    ],
  },

  // ===== M&A =====
  {
    question: '해외 M&A 절차와 단계별 유의사항은?',
    answer:
      '해외 M&A(인수합병)의 일반적인 절차와 단계별 유의사항:\n\n' +
      '1. 사전 준비 단계 (1~3개월)\n' +
      '   - M&A 전략 수립: 목적, 규모, 예산, 일정 설정\n' +
      '   - 타겟 기업 발굴: 투자은행(IB), 컨설팅 회사, 현지 네트워크 활용\n' +
      '   - NDA 체결: 비밀 유지 계약 선행\n\n' +
      '2. 예비 실사 단계 (1~2개월)\n' +
      '   - 공개 정보 기반 예비 분석 (Public Info Memo)\n' +
      '   - LOI(의향서) 제출: 대략적 조건, 독점 협상권, 기한 명시\n' +
      '   - 예비 가치 평가\n\n' +
      '3. 정밀 실사 단계 (2~4개월)\n' +
      '   - 재무 실사: 재무제표, 부채, 자산, 세무 리스크\n' +
      '   - 법률 실사: 계약, 소송, 규제, 지재권, 노무\n' +
      '   - 사업 실사: 시장, 경쟁사, 고객, 공급망\n' +
      '   - ESG 실사: 최근 중요성 증가\n\n' +
      '4. 협상 및 계약 체결 (1~3개월)\n' +
      '   - SPA(주식매매계약) 또는 APA(자산매매계약) 협상\n' +
      '   - 가격 조정 메커니즘(Locked Box vs Completion Accounts)\n' +
      '   - 진술·보장(Representations & Warranties) 조항\n' +
      '   - 손해배상 한도(Indemnification Cap) 및 면제 항목\n\n' +
      '5. 규제 승인 및 마감 (1~6개월)\n' +
      '   - 기업결합 심사: 경쟁 당국 신고 (FDI 심사 포함)\n' +
      '   - 외국인 투자 신고: 현지 투자 법률 준수\n' +
      '   - 대금 지급 및 주식/자산 이전\n' +
      '   - 사후 통합(PMI, Post-Merger Integration) 계획 수립\n\n' +
      '※ 각 국가별 규제(외국인 투자 심사, 경쟁법, 산업별 규제)를 사전에 반드시 확인하세요.',
    category: 'M&A',
    sources: [
      { title: 'KOTRA 해외 M&A 가이드', organization: 'KOTRA' },
      { title: 'UNCTAD Investment Policy Hub', url: 'https://investmentpolicy.unctad.org', organization: 'UNCTAD' },
    ],
    relatedQuestions: [
      '해외 M&A 규제 심사 국가별 특징',
      'M&A 실사 체크리스트',
      '사후 통합(PMI) 성공 전략',
    ],
  },

  // ===== 물류 =====
  {
    question: '국제 물류 관리 시 주요 리스크와 대응 방안은?',
    answer:
      '국제 물류 관리에서 발생할 수 있는 주요 리스크와 대응 방안:\n\n' +
      '1. 운송 지연 리스크\n' +
      '   - 원인: 항만 적체, 기상 악화, 선사·항공사 파업\n' +
      '   - 대응: Buffer Time 설정, 복수 운송사 계약, 화물 추적 시스템 구축\n\n' +
      '2. 물류비 변동 리스크\n' +
      '   - 원인: 유가 상승, 해운 운임 급등, 환율 변동\n' +
      '   - 대응: 장기 운송 계약(고정 운임), 연료 할증료(BAF) 조항 명시\n\n' +
      '3. 통관 리스크\n' +
      '   - 원인: 서류 오류, HS 코드 분류 오류, 규격 미달\n' +
      '   - 대응: 사전 통관 심사, 관세사 선임, 통관 리스트 사전 점검\n\n' +
      '4. 화물 손상/분실 리스크\n' +
      '   - 원인: 부적절한 포장, 취급 부주의, 도난\n' +
      '   - 대응: 적절한 포장 및 표시, 보험 가입(All Risk), 사진 기록 보관\n\n' +
      '5. 공급망 리스크\n' +
      '   - 원인: 코로나19, 지정학적 갈등, 자연재해\n' +
      '   - 대응: 공급망 다변화, 안전 재고 확보, 공급망 매핑\n\n' +
      '6. 규제 리스크\n' +
      '   - 원인: 수출통제(미국 EARS), 제재(Sanctions), 환경 규제\n' +
      '   - 대응: 수출통제 컴플라이언스 프로그램 구축, KYC 강화\n\n' +
      '※ 글로벌 물류 리스크 관리는 사전 예방이 가장 중요합니다.',
    category: '물류',
    sources: [
      { title: '한국국제물류협회 물류 리스크 관리 가이드', organization: '한국국제물류협회' },
      { title: '세계은행 물류 성과 지수(LPI)', url: 'https://lpi.worldbank.org', organization: 'World Bank' },
    ],
    relatedQuestions: [
      '해상 운임(Freight Rate) 결정 요인',
      '인코텀즈 2020에 따른 물류 비용 부담',
      '공급망 리스크 평가 방법',
    ],
  },

  // ===== 인증 =====
  {
    question: '해외사업 경력 인증(Career Certification) 신청 방법은?',
    answer:
      'Global Career Link의 해외사업 경력 인증 서비스 신청 방법입니다:\n\n' +
      '1. 회원 가입 및 로그인\n' +
      '   - 개인/법인 회원 가입 후 본인 인증 완료\n' +
      '   - 이메일 및 휴대폰 인증 필수\n\n' +
      '2. 경력 입력\n' +
      '   - 각 경력(회사)별로 근무 기간, 직위, 담당 업무 입력\n' +
      '   - 해외사업 관련 프로젝트 상세 기술 (자유 텍스트)\n' +
      '   - 사용 기술/언어 등 부가 정보 입력\n\n' +
      '3. 증빙 서류 업로드\n' +
      '   - 재직증명서, 경력증명서, 프로젝트 완료 확인서 등\n' +
      '   - PDF, JPG, PNG 형식 지원 (최대 20MB)\n\n' +
      '4. 심사 및 검증\n' +
      '   - AI 역량 분석: 입력된 경력 텍스트에서 핵심 역량 키워드 추출\n' +
      '   - 전문가 심사: 해외사업 분야 전문 심사위원의 서류 검토\n' +
      '   - 필요 시 추가 서류 요청 또는 전화 인터뷰 진행\n\n' +
      '5. 인증서 발급\n' +
      '   - 경력 인증 완료 시 인증서 발급 (국문/영문 선택 가능)\n' +
      '   - 블록체인 기반 진위 확인 코드 제공\n' +
      '   - 인증 유효 기간: 발급일로부터 2년 (갱신 가능)\n\n' +
      '※ 일반 심사: 7~14일 소요 / 신속 심사: 2~3일 소요 (유료)',
    category: '인증',
    sources: [
      { title: 'Global Career Link 서비스 소개', organization: 'Global Career Link' },
    ],
    relatedQuestions: [
      '경력 인증에 필요한 증빙 서류 목록',
      '해외사업 경력 인증의 활용처',
      '인증서 갱신 절차',
    ],
  },
  {
    question: '경력 인증 심사 기준은 무엇인가요?',
    answer:
      'Global Career Link의 경력 인증 심사는 다음 5개 영역을 기준으로 평가합니다:\n\n' +
      '1. 해외사업 경력 기간 (30%)\n' +
      '   - 해외사업 관련 실무 경력 총 기간\n' +
      '   - 최소 기준: 1년 이상 (단, 프로젝트 단위 평가 가능)\n' +
      '   - 경력 기간별 차등 점수 부여\n\n' +
      '2. 해외 지역 전문성 (20%)\n' +
      '   - 특정 지역(동남아, 북미, 유럽 등)에서의 근무/프로젝트 경험\n' +
      '   - 현지 파견 근무, 현지 파트너사 협업 경험 등\n' +
      '   - 복수 지역 경험 시 가산점\n\n' +
      '3. 직무 역량 (25%)\n' +
      '   - 시장조사, 바이어 발굴, 계약 협상, 관세/통관 등 실무 능력\n' +
      '   - AI 키워드 분석 + 전문가 평가 결합\n' +
      '   - 경력 기술서의 구체성과 논리성도 평가\n\n' +
      '4. 산업 지식 (15%)\n' +
      '   - 특정 산업(IT, 배터리, 자동차, 화장품 등)에 대한 깊이 있는 이해\n' +
      '   - 산업별 특수성과 규제 환경 이해도\n\n' +
      '5. 소프트 스킬 및 언어 능력 (10%)\n' +
      '   - 크로스컬쳐 커뮤니케이션 능력\n' +
      '   - 외국어 능력 (영어 필수, 제2외국어 가점)\n' +
      '   - 위기 관리 및 네트워킹 능력\n\n' +
      '※ 총점 70점 이상 시 인증서 발급 (70~79: 일반, 80~89: 우수, 90 이상: 최우수)',
    category: '인증',
    sources: [
      { title: 'Global Career Link 심사 기준 안내', organization: 'Global Career Link' },
    ],
    relatedQuestions: [
      '경력 인증 점수 계산 방법',
      '인증 등급별 혜택',
      '추가 점수 획득 방법 (가점 항목)',
    ],
  },

  // ===== 일반 상담 =====
  {
    question: '해외 진출 초기 시장 조사 방법은?',
    answer:
      '해외 시장 진출 초기 단계에서 효과적인 시장 조사 방법:\n\n' +
      '1. 1차 데스크 리서치\n' +
      '   - KOTRA 해외시장뉴스 (www.kotra.or.kr): 국가별·산업별 시장 리포트\n' +
      '   - 한국무역협회 통계 (www.kita.net): 수출입 통계 및 동향\n' +
      '   - 관세청 무역통계 (unipass.customs.go.kr): 품목별 교역 데이터\n' +
      '   - 세계은행 데이터 (data.worldbank.org): 거시 경제 지표\n' +
      '   - ITC Trade Map (www.trademap.org): 글로벌 교역 흐름 분석\n\n' +
      '2. 2차 현지 조사\n' +
      '   - KOTRA 무역관 현지 시장 보고서 요청\n' +
      '   - 현지 전시회 참관/참가\n' +
      '   - 현지 컨설팅 회사 시장 조사 의뢰\n' +
      '   - 바이어/에이전트 사전 인터뷰\n\n' +
      '3. 분석 프레임워크\n' +
      '   - PESTLE 분석: 정치, 경제, 사회, 기술, 법률, 환경\n' +
      '   - Porter\'s Five Forces: 경쟁 강도, 진입 장벽, 대체재 등\n' +
      '   - SWOT 분석: 강점, 약점, 기회, 위협\n' +
      '   - 시장 규모(TAM, SAM, SOM) 추정\n\n' +
      '4. 체크포인트\n' +
      '   - 시장 규모와 성장률\n' +
      '   - 경쟁 상황 (현지 기업, 타국 기업, 한국 기업)\n' +
      '   - 규제 환경 (인증, 수입 제한, 관세)\n' +
      '   - 유통 채널 구조\n' +
      '   - 소비자 선호도 및 구매력\n\n' +
      '※ 초기 시장 조사는 최소 3개월 이상 충분한 시간을 투자하세요.',
    category: '일반상담',
    sources: [
      { title: 'KOTRA 해외시장뉴스', url: 'https://www.kotra.or.kr', organization: 'KOTRA' },
      { title: '한국무역협회 무역통계', url: 'https://www.kita.net', organization: '한국무역협회' },
    ],
    relatedQuestions: [
      '해외 시장 조사 체크리스트',
      'KOTRA 지원 프로그램 소개',
      'PESTLE 분석 예시와 작성법',
    ],
  },
  {
    question: '해외 비즈니스 파트너 실사 방법은?',
    answer:
      '해외 비즈니스 파트너 실사(Due Diligence)의 주요 방법:\n\n' +
      '1. 기본 정보 확인\n' +
      '   - 법인 등기부 등본 (Certificate of Incorporation)\n' +
      '   - 사업자 등록증 (Business License)\n' +
      '   - 대표자 신분증 (Passport/ID)\n' +
      '   - 주주 구성 및 실소유주 정보\n\n' +
      '2. 재무 건전성\n' +
      '   - 최근 2~3년 감사/세무 보고서\n' +
      '   - 신용 평가 보고서 (Dun & Bradstreet, 현지 신용평가사)\n' +
      '   - 은행 레퍼런스 레터\n' +
      '   - 부채 현황 및 지급 능력\n\n' +
      '3. 법적 리스크\n' +
      '   - 소송/분쟁 이력 (Litigation Search)\n' +
      '   - 파산/회생 절차 이력\n' +
      '   - 제재 리스트 확인 (UN, OFAC, EU 제재 목록)\n' +
      '   - 부패 리스크 (Transparency International CPI, TRACE)\n\n' +
      '4. 사업 역량\n' +
      '   - 업계 경험 및 네트워크\n' +
      '   - 기존 고객/파트너 레퍼런스 체크\n' +
      '   - 시장 내 평판 (현지 협회, 대사관, KOTRA 무역관)\n' +
      '   - 시설 방문 및 현장 실사\n\n' +
      '5. 실사 단계별 체크포인트\n' +
      '   - 1차: 공개 정보 + 서류 검토 (1~2주)\n' +
      '   - 2차: 현지 방문 + 면담 + 시설 확인 (1주)\n' +
      '   - 3차: 법률/회계 전문가 검증 (2~4주)\n\n' +
      '※ 실사 비용은 규모에 따라 $5,000~$50,000까지 다양합니다.\n' +
      '※ 실사 결과에 따라 계약 조건(Term Sheet) 조정이 필요할 수 있습니다.',
    category: '일반상담',
    sources: [
      { title: 'UN Global Compact Due Diligence Guide', url: 'https://www.unglobalcompact.org', organization: 'UN Global Compact' },
      { title: 'KOTRA 해외 파트너 실사 가이드', organization: 'KOTRA' },
    ],
    relatedQuestions: [
      '해외 파트너 재무 실사 체크리스트',
      '해외 부패 방지법(FCPA) 준수 사항',
      '신뢰할 수 있는 현지 실사 업체 선정 기준',
    ],
  },
  {
    question: '해외 전시회 참가 시 준비 사항은?',
    answer:
      '해외 전시회 성공적 참가를 위한 준비 사항:\n\n' +
      '1. 사전 준비 (참가 3~6개월 전)\n' +
      '   - 전시회 선정: 전문성, 참관객 규모, 타겟 바이어 확인\n' +
      '   - 부스 위치 선정: 주요 동선, 경쟁사 위치 고려\n' +
      '   - 예산 수립: 부스비, 인테리어, 출장비, 홍보비, 샘플비\n' +
      '   - KOTRA 해외 전시회 지원 사업 확인 (참가비 일부 지원 가능)\n\n' +
      '2. 마케팅 준비 (참가 1~3개월 전)\n' +
      '   - 부스 디자인: 제품 전시, 브로셔, 홍보 영상 준비\n' +
      '   - 사전 바이어 미팅 예약: 메일/전화로 어포인먼트 설정\n' +
      '   - 홍보 자료: 영문/현지어 카탈로그, 명함, 샘플\n' +
      '   - 온라인 홍보: 소셜 미디어, 뉴스레터, 전시회 앱\n\n' +
      '3. 운영 준비 (참가 1개월 전)\n' +
      '   - 부스 운영 인력 선정 및 교육: 제품 지식, 협상 스킬, 언어\n' +
      '   - 상담 스크립트 준비: 30초 피치, Q&A\n' +
      '   - 리드 관리 시스템: QR 코드, CRM, 명함 스캐너\n' +
      '   - 경쟁사 분석: 부스 방문, 제품 조사\n\n' +
      '4. 사후 관리 (참가 후)\n' +
      '   - 48시간 내 리드 후속 이메일 발송\n' +
      '   - 상담 내용 데이터베이스화\n' +
      '   - 유망 바이어 우선 후속 미팅\n' +
      '   - ROI 분석: 상담 건수, 계약 성사율, 비용 대비 효과\n\n' +
      '※ 주요 해외 전시회: CES(미국, 1월), Ambiente(독일, 2월), Canton Fair(중국, 4월/10월) 등',
    category: '일반상담',
    sources: [
      { title: 'KOTRA 해외 전시회 참가 가이드', organization: 'KOTRA' },
      { title: '한국전시산업진흥회 해외 전시회 정보', organization: '한국전시산업진흥회' },
    ],
    relatedQuestions: [
      '2025년 주요 해외 전시회 일정',
      'KOTRA 전시회 참가 지원금',
      '전시회에서 효과적인 바이어 응대 방법',
    ],
  },
];

// -----------------------------------------------------------
// 헬퍼 함수
// -----------------------------------------------------------

/**
 * 검색어와 질문 간의 간단한 유사도 계산
 * 공통 단어의 비율로 유사도 산출
 */
function calculateSimilarity(query: string, question: string): number {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[?.,!?()]/g, '')
      .trim();

  const queryWords = Array.from(new Set(normalize(query).split(/\s+/)));
  const questionWords = Array.from(new Set(normalize(question).split(/\s+/)));

  if (queryWords.length === 0) return 0;

  let commonWordCount = 0;
  for (const word of queryWords) {
    // 완전 일치 또는 부분 포함 검사
    if (word.length <= 1) continue; // 1글자 제외
    for (const qWord of questionWords) {
      if (qWord.includes(word) || word.includes(qWord)) {
        commonWordCount++;
        break;
      }
    }
  }

  // 공통 단어 수 기반 유사도 점수
  const ratio = commonWordCount / Math.max(queryWords.length, 1);
  // 길이가 긴 질문은 더 많은 매칭 기회가 있으므로 보정
  return Math.min(1, ratio * 1.2);
}

/**
 * 주어진 검색어로 FAQ 지식 베이스에서 가장 유사한 질문 검색
 * 상위 3개 결과 반환
 */
function searchFAQ(query: string): FAQMatchResult[] {
  const results: FAQMatchResult[] = FAQ_KNOWLEDGE_BASE.map((faq) => ({
    faq,
    score: calculateSimilarity(query, faq.question),
  }));

  return results
    .filter((r) => r.score > 0.15) // 최소 유사도 임계값
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

// -----------------------------------------------------------
// 컨설팅 챗봇 구현
// -----------------------------------------------------------

/**
 * ConsultingChatbot 인터페이스의 구현체
 * 글로벌 비즈니스 관련 질문에 FAQ 지식 베이스 기반으로 답변 제공
 * 향후 RAG(벡터 검색 + LLM)로 확장 가능한 구조
 */
export class GlobalBusinessConsultant implements ConsultingChatbot {
  /**
   * 사용자의 해외사업 관련 질문에 대해 FAQ 지식 베이스 기반 답변을 반환한다.
   *
   * @param query - 사용자의 질문 텍스트
   * @param userId - 사용자 ID (향후 개인화/이력 추적용, 현재는 미사용)
   * @returns 챗봇 응답 (답변, 출처, 연관 질문, 신뢰도)
   */
  async getAnswer(
    query: string,
    userId?: string
  ): Promise<ChatbotResponse> {
    try {
      if (!query || query.trim().length === 0) {
        return {
          answer: '질문을 입력해주세요. 해외사업 관련 궁금하신 점을 물어보세요.',
          sources: [],
          relatedQuestions: [],
          confidence: 'low',
        };
      }

      // FAQ 지식 베이스 검색
      const matches = searchFAQ(query);

      if (matches.length === 0) {
        return this.buildFallbackResponse(query);
      }

      // 가장 유사도가 높은 FAQ 선택
      const topMatch = matches[0];

      // 신뢰도 결정
      const confidence: 'high' | 'medium' | 'low' =
        topMatch.score >= 0.7 ? 'high' : topMatch.score >= 0.4 ? 'medium' : 'low';

      // 연관 질문은 상위 매칭 FAQ의 관련 질문 + 다른 매칭 결과의 질문 포함
      const relatedQuestions = this.collectRelatedQuestions(matches);

      return {
        answer: topMatch.faq.answer,
        sources: topMatch.faq.sources,
        relatedQuestions,
        confidence,
      };
    } catch (error) {
      throw new AIServiceError(
        '컨설팅 챗봇 응답 생성 중 오류가 발생했습니다.',
        'GlobalBusinessConsultant',
        error
      );
    }
  }

  /**
   * FAQ 매칭 결과에서 연관 질문 목록 수집 (중복 제거, 최대 5개)
   */
  private collectRelatedQuestions(matches: FAQMatchResult[]): string[] {
    const questions = new Set<string>();

    for (const match of matches) {
      // 상위 FAQ의 연관 질문 우선 추가
      if (match === matches[0]) {
        match.faq.relatedQuestions.forEach((q) => questions.add(q));
      } else {
        // 다른 FAQ의 질문 자체를 연관 질문으로 추가
        questions.add(match.faq.question);
      }
    }

    return Array.from(questions).slice(0, 5);
  }

  /**
   * FAQ 미매칭 시 fallback 응답 생성
   * 카테고리별 대표 질문을 제안
   */
  private buildFallbackResponse(query: string): ChatbotResponse {
    return {
      answer:
        '죄송합니다. 입력하신 질문과 정확히 일치하는 정보를 찾을 수 없습니다.\n\n' +
        '다음과 같은 질문에 도움을 드릴 수 있습니다:\n\n' +
        '- 수출 절차: 베트남, 중국, 미국, EU 등 국가별 수출 가이드\n' +
        '- 법인 설립: 미국, 베트남, 인도네시아 등 법인 설립 절차\n' +
        '- FTA/관세: 원산지 증명, 관세 환급, FTA 활용\n' +
        '- 계약: 수출 계약서, 에이전트 계약, 인코텀즈\n' +
        '- 지재권: 해외 특허/상표 등록, IP 보호 전략\n' +
        '- M&A: 해외 인수합병 절차와 실사 방법\n' +
        '- 물류: 국제 물류 리스크와 대응 방안\n' +
        '- 인증: 경력 인증 신청 및 심사 기준\n\n' +
        '더 구체적으로 질문해 주시면 더 정확한 정보를 제공해 드리겠습니다.',
      sources: [],
      relatedQuestions: FAQ_KNOWLEDGE_BASE.slice(0, 5).map((faq) => faq.question),
      confidence: 'low',
    };
  }
}

/** 싱글톤 인스턴스 생성 편의 함수 */
export const consultingChatbot = new GlobalBusinessConsultant();
