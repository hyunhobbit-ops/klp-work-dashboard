# CLAUDE.md — KLP KOREA 업무 대시보드

## 프로젝트 개요
- **프로젝트**: KLP KOREA 업무 대시보드
- **기술 스택**: Vanilla JS + HTML + CSS (프레임워크 없음)
- **백엔드**: Supabase (인증, 프로필)
- **배포**: Vercel (https://klp-work-dashboard.vercel.app)
- **저장소**: GitHub (hyunhobbit-ops/klp-work-dashboard)

## 파일 구조
- `app.js` — 모든 로직 (인증, 렌더링, CRUD)
- `index.html` — 전체 HTML 구조
- `styles.css` — Toss 스타일 디자인 시스템
- `doc-generator.html` — 디자인확인서(DC)/작업요청서(WR) 생성기 (독립 페이지)
  - 인쇄 방법·포장 select는 목록에 없는 값이면 `setSelOrCustom`으로 '기타 + 직접 입력' (그냥 value에 넣으면 빈 값 → 저장 때 사라지고, 다시 열면 '없음'으로 읽혀 인쇄비가 합계에서 빠졌음 · 2026-10-19). 문서 생성기에서 DC를 불러와 WR을 만들면(`selectLinkedDC`) 같은 `source_doc_number`의 국내 프로젝트 매입 정보를 채움
- 단일 파일 구조 유지, 파일 분리하지 않음

## 배포 규칙
- 코드 수정 후 항상 **git commit → push → vercel --prod --yes** 순서로 배포
- 커밋 메시지는 한국어로 작성
- 배포 완료 후 URL 안내

## 권한 체계
- **관리자급**: 관리자, 부장, 대표 → 모든 데이터 조회 가능
- **임원급**: 임원, 차장, 과장 → 전체 + 임원 + 본인 데이터
- **일반**: 전체 + 본인 데이터만
- 권한은 Supabase `profiles` 테이블의 `role` 컬럼 기준
- 코드 내 `ADMIN_ROLES`, `EXEC_ROLES` 배열로 관리

## 일일계획표
- 기본 탭: 전체보기
- 탭 구조: 전체보기 / 전체(공통) / 임원 / 대표님 / 개인별
- 담당자: 전체, 임원, 대표님, 이현주, 김현호, 유지은, 구정두
- 전체보기에서 컬럼 제목 클릭 시 해당 탭으로 이동
- 각 컬럼 하단 인라인 입력으로 빠른 할 일 추가 (Enter)
- 각 컬럼 헤더 + 버튼으로 상세 할 일 추가 (모달)

## 택배 관리
- 행 클릭 시 사이드바 상세 패널 없음 (제거됨)
- 더블클릭 인라인 편집 + 편집 버튼 모달 수정
- 체크박스 선택 후 로젠택배 엑셀 내보내기 (SheetJS)
- 엑셀 양식: 수화주/우편번호/주소/휴대폰번호/수량(1 고정)/금액(2750 고정)/선착불/상품명/옵션/비고
- 연도별, 월별 필터링 지원
- **이미지 자동입력** (`analyzeDeliveryImageFile` → `api/analyze-delivery.js`): 2026-10 Sonnet 4.6(사진 1568px 한계) 인식률 문제로 **Claude Sonnet 5.5 + 고해상도**로 교체. 클라이언트가 긴 변 2576px·JPEG 0.92로 보냄. 서버는 구조화 출력(`output_config.format` json_schema, 강제 tool_choice는 5.5에서 400) + effort `high` + `fallbacks: "default"`(beta `server-side-fallback-2026-07-01`), 이름·전화·우편번호를 한 글자씩 대조하라는 지시. 요청이 400이면 예전 방식(Sonnet 4.6 + 도구)으로 한 번 재시도. 응답 `engine`에 실제 모델. Vercel 환경변수 `ANTHROPIC_DELIVERY_MODEL`(예: claude-opus-5-5)·`ANTHROPIC_DELIVERY_EFFORT`로 코드 수정 없이 변경. 대략 장당 20~40원(Opus 5.5는 45~85원)

## 🧾 펀딩 사양 체크 (프로젝트 > 펀딩, `fundingSpecHtml`) — 2026-11-16
- `funding_meta.checklist` 항목에 `cost`(1개 매입가, 숫자 문자열)·`cur`('KRW'|'USD')·`qty`(수량) 추가 — 카드에 매입가·원/$·수량 칸(`fundingSpecCostHtml`), 합계 = 단가×수량, 위에 전체 합계(숨김·해당 없음 제외, 원·$ 따로). 바꿔도 다시 그리지 않고 합계만 갱신(`fundingSpecSetCost`)
- **표 보기가 기본**(`fundingSpecTableHtml`, `☰ 표 | ▦ 카드` — localStorage `fs_view`): 한 줄 = 작은 사진(48px)·항목·상태·사양 내용·매입가·수량·합계·메모. 내용 없는 줄은 노란 바탕 + '내용 없음', 확정은 초록 줄. `● 아직 안 정한 것만 n`(`_fsOnlyMiss`) = 확정·해당 없음 아닌 것만
- 항목 이름·⤢ 버튼 → 크게 보기 창(`fundingSpecOpen`, `#fsBig`): 큰 사진·사진 띠, 사양 내용 18px·메모 16.5px·매입가 큰 칸, ‹ › / ←→로 다른 항목, Esc 닫기. 닫으면 카드 다시 그림

## 🎨 리뉴얼 C안 (2026-11, 현호님 결정) — 단계별 진행 중
- **원칙**: 기능·데이터는 그대로, 겉모습과 메뉴 위치만. **그라데이션 쓰지 않음**(현호님 요청, 단색만). 색 = KLP 로고 파랑(#1F85FF, 면 색은 흰 글씨가 읽히게 조금 진한 `--blue` #1472E8). 빨강·주황·초록은 상태 표시에만. 폰 전용 화면(`mRoot`)은 구조 유지
- **1단계 완료**: 왼쪽 2단 메뉴 + 색 + 홈. 가안 원본: `~/Desktop/hyunho-server/dashboard-redesign-draft/` (저장소 밖)
- **2단 메뉴**: `.sidebar` = `.rail`(큰 메뉴, `data-grp`) + `.sidebar-panel`(세부 메뉴). 사이드바의 `.nav-group[data-rail="work|sale|prop|lib|tool|link|set"]` 중 `.rail-on`만 보임. `railSet(grp)`, 탭을 열면 `switchTab` → `railSyncTab`이 그 묶음으로, `railRefresh`는 모듈·권한으로 다 숨은 묶음의 큰 메뉴 버튼을 숨김. 새 메뉴는 알맞은 `data-rail` 묶음 안에 `.nav-item[data-tab]`으로 추가 (아이콘은 CSS로 숨김, 큰 메뉴 이름은 `RAIL_GROUPS`)
- 알림 받기·카톡 연결·비밀번호·이름·로그아웃은 `.nav-my`(설정 묶음), 아바타(`#userAvatar`)는 큰 메뉴 맨 아래
- **홈** (`renderHome` + `hm*`): 숫자 4칸(`hmRenderProjectsKpi`·`hmRenderOverKpi`·`hmRenderPayKpi` — 입금·계산서는 `cashCanAccess()`만, 다른 직원은 긴급 항목) / 상담 흐름(`hmLoadFlow`: 진행 단계 7칸·최근 통화, 1분에 한 번만 조회, 금액·마진은 자금확인 권한자만) / 오늘 할 일(체크 → `toggleTask`) / 이번 주 납기(`hmRenderWeekDue`, 왼쪽 메뉴 아래 `#navWeekTip`도 같은 숫자) / 그 아래 기존 마감 카드·내 프로젝트·매입매출 현황·긴급 항목. 경영목표 배너·바로가기 카드는 뺌(메뉴에 있음)
- **2단계 완료**: 자금확인 카드(`.cash-tiles`·`.cash-sec`) · 화면 그라데이션 제거. 국내 프로젝트 보드는 만들었다가 현호님 판단으로 뺌(2026-11-04, 표가 한눈에 보기 좋음) — 국내는 기존 표 유지
- **그라데이션을 일부러 남긴 곳**: 고객에게 나가는 문서·시안 — 견적서 PDF(`app.js` 견적서 머리·합계), 제안서 미리보기 `.pp-cta`, AI 광고 시안(사진 위 어둡게 까는 층). 바꿀지는 현호님 결정 대기
- **3단계 완료**: 일일계획표 (`styles.css` 끝 '3단계' 묶음 + `renderColumn`의 `.daily-col-prog` 진행 막대. 동작은 그대로, 칸은 카드·할 일은 줄·이모지 뺌·'보통' 태그 숨김)
- **4단계 완료**: 상담·견적 (`styles.css` 끝 '4단계' 묶음, 구성 그대로). 상태 색 = 진행 파랑 / 수주 진한 파랑 / 납품·정산·마감 초록 / 대기·보류 회색 / 실패 빨강. 담당자 8색 이름표(`inqbWhoColor`)와 보드 '마감' 칸은 유지. 가안: `dashboard-redesign-draft/inquiry-template.html`
- **원칙 추가**: 표·정보 많은 화면은 구성을 유지하고 색·간격만. 크게 바꿀 땐 가안 먼저(국내 보드를 만들었다가 되돌린 경험)
- **5단계 완료**: 통화 기록 (`styles.css` 끝 '5단계' 묶음, 구성 그대로. 받은 전화 파랑·건 전화 회색·부재중 빨강)
- **남은 단계**: 다른 화면(프로젝트 등) 차례로

## UI/UX 규칙
- 한국어 UI, Toss 스타일 디자인
- Pretendard 폰트 사용
- 모바일 반응형 지원 (카드 그리드)
- 토스트 메시지로 사용자 피드백
- 디자인 변수는 CSS :root에 정의

## Supabase 연동
- URL: **`https://api.klpkorea.cloud`** (맥미니 자체 운영, 2026-10-12 이전 완료 — 아래 "맥미니 서버" 참조). 예전 클라우드 `vtulmuxkriklpiibiues.supabase.co`는 Free로 내려 둔 비상 사본일 뿐 **운영에 쓰지 않음**
- 인증: **Supabase Auth (signInWithPassword)** — 2026-05-19 Phase 1 보안 이전 완료
  - 사용자 입력 UX는 그대로 (이름 + 비번) — 내부적으로 name→email 매핑 후 Auth
  - 5명 직원의 email: 김현호는 `hyunhobbit@naver.com` (실제), 나머지는 `<로그인이름>@klp.local` (synthetic)
  - 비번은 Supabase Auth에서 bcrypt 해싱 보관, 평문 컬럼 없음
- `profiles` 테이블: id, name, role, email, auth_user_id (password 컬럼 제거됨)
- `quotes` 테이블: 단독 견적서 (DC와 무관하게 작성). `quotes.sql` 참조. 스키마는 DC 필드 축약본 + `note` 비고 + 시안 이미지 없음
- `projects_domestic` 테이블: 국내 프로젝트. **매출 + 매입 통합 단일 행 모델** (부모/자식 구조 아님)
  - 매출: `unit_price`, `unit_price_vat`, `print_fee`, `packaging_fee`, `revenue` 등
  - 매입: `supplier`, `supplier_contact`, `supplier_unit_price`, `supplier_print_fee`, `supplier_packaging_fee`, `supplier_revenue` 등 `supplier_*` 9개 컬럼
  - `parent_project_id`는 레거시이며 더 이상 사용하지 않음
  - `source_doc_number`: 연결된 디자인확인서 `doc_number` (DC 저장 시 자동 업데이트)
- `confirmations` 테이블: DC/WR 문서 저장 (`doc-generator.html` 전용)
  - `doc_number`에 UNIQUE 제약 (2026-05-19 Phase 3, migration 008). 동시 저장 race는 `saveConfirmationWithRetry`가 23505 catch → 재시도로 처리. WR 형식은 `YYMM_NNNN_K` (parent DC + suffix), retry 시 suffix만 증가.
- RPC 함수
  - `delete_all_marketdb()` (Phase 3, migration 009): `SECURITY DEFINER`. 내부에서 `auth.uid → profiles.name` 조회 → 이현주/김현호/김관택만 실행. anon EXECUTE 차단. `app.js deleteAllMarketdb`가 호출.
- ⚠️ **백업·임시 테이블도 public 스키마에 만들면 즉시** `enable row level security` + `revoke all … from anon, authenticated` (2026-10 `clients_category_backup_20260922`가 RLS 없이 노출돼 Supabase 보안 경고 → migration 057로 잠금)
- RLS 정책: **단순 모델** — `authenticated` = 모든 내부 18개 테이블 풀 액세스. `proposals`/`products`는 anon SELECT 허용(거래처 공유 링크용). `profiles`는 anon SELECT 허용(handleLogin의 name→email 매핑용). 새 테이블 추가 시 동일 패턴 따를 것 (`migrations/` 폴더 참조).
- 세션 관리: Supabase가 JWT를 자동 관리, `localStorage.klp_user`는 display name 캐시 + `doc-generator.html` 호환용 보조. 정식 인증은 `sb.auth.getSession()`
- `doc-generator.html`은 SDK가 아닌 hand-rolled `sbFetch` 사용 — bootstrapAuthSession에서 access_token 추출 후 Bearer 자동 첨부 (RLS 잠금 대응). `sbFetch`는 `res.ok` 체크 + 에러 throw 패턴 (Phase 3 #11).
- **페이지네이션**: 큰 테이블 로드는 `paginatedLoad(table, options)` 헬퍼 사용 — 첫 N개만 로드 + `renderLoadMoreButton`으로 "남은 X건 더 보기" UI. 새 list view 추가 시 동일 패턴 따를 것 (Phase 3 #10). 단, kanban/relational 묶음 화면(daily_tasks, planning_*)은 cap 내에서 auto-loop 패턴 사용.
  - ⚠️ **(2026-09-29 전체 정리)** 작은 목록(국내 프로젝트·견적·상품·제안서·중고마켓DB·마케팅·견적서·마진·회의록·해외 거래처·바로가기)은 로드 직후 `loadAllPages(pageState)`로 **전부** 불러옴 → 검색·필터·연결이 항상 전체 기준. 큰 목록: 거래처(3천+)는 검색·필터·조회 때 `ensureAllClientsLoaded`, 택배(2천+)는 검색·종류·연도·월 필터를 쓰면 `renderDeliveries`가 전체 기간을 끝까지 불러옴. 일일계획표는 **최신부터(id desc)** 불러와 상한(20000)을 넘어도 새 할 일이 안 빠지게 한 뒤 id 오름차순으로 정렬. 거래처 자동완성(마진계산기·견적서)은 `fetchAllClientNames`, 엑셀 가져오기 중복 확인은 `fetchAllClients`, `openEditClient`는 목록에 없으면 DB에서 조회
  - ⚠️ 첫 N개만 불러온 목록에서 **검색·필터는 전체를 대상으로** 해야 함. 거래처 DB는 검색어/분류 필터를 쓰는 순간 `ensureAllClientsLoaded()`가 남은 페이지를 다 불러와 `clients`를 채움 (예전엔 이름순 500개 안에서만 찾아 삼인물산주식회사 같은 뒤쪽 거래처가 안 나왔음)
  - 상품 DB 공급처 칸(`fillSupplierDatalist`/`onSupplierInput`)도 같은 이유로 전체를 불러온 뒤 확인하고, (주)·공백 차이는 `clientNameKey`로 같은 거래처로 봄
  - 거래처 상세 모달의 상담·견적·국내 프로젝트 이력은 `renderClientHistory`가 **DB에서 직접** 조회 (inquiries·projects_temp·projects_domestic 매출처/매입처). 이름은 `clientNameKey`로 (주)·주식회사·공백을 빼고 비교

## 멀티테넌트 (SaaS) — 2026-07-20 기반 공사 (migrations 021~026)
- **목적**: KLP 전용 앱 → 여러 회사가 회사별 칸막이 안에서 쓰는 판매 제품. KLP = `company_id = 1`.
- **회사 테이블** `companies`: id, name, plan, active, `settings` jsonb(`brandName`, `logoUrl`, `primaryColor`, `enabledModules[]`).
- **테넌트 격리**: 모든 테넌트 테이블(24개)에 `company_id` 컬럼(NOT NULL). RLS = `company_id = current_company_id()`.
  - `current_company_id()`: security definer, `auth.uid()` → profiles.company_id. (`current_profile_name/role`과 동일 패턴)
  - `set_company_id()`: BEFORE INSERT 트리거 — company_id 미지정 시 자동 기입(profiles 제외). **앱 insert 코드는 company_id를 보낼 필요 없음.**
  - meetings/meeting_actions는 기존 비공개 규칙 + 회사 경계 AND. profiles는 익명 로그인 매핑(`profiles_anon_login_lookup`) 유지 + authenticated는 회사 스코프.
  - **KLP 안전성**: 모든 KLP 행·유저가 company_id=1이라 조건이 항상 참 → 기존과 동일 동작. 롤백: `migrations/025_tenant_rls_rollback.sql`.
- **직원·담당자는 데이터**: 하드코딩 이름 제거. `companyPeople()`/`assigneeOptionList()`/`meetingStaffList()`/`planningAssigneesList()` 접근자가 KLP면 기존 고정값, 아니면 회사 profiles 기반. `isAdminUser/isExecUser`는 이름(KLP) + 역할 fallback(신규 회사). 임원/대표님 특수 컬럼은 `_isKlpCompany()` 게이팅.
- **브랜딩·모듈**: 로그인 시 `loadCompanyContext()` → `applyCompanyBranding()`(회사명·`--blue`/`--klp-brand` 색) + `applyModuleGating()`(enabledModules 없는 사이드바 항목 숨김, `data-tab`→모듈키). KLP settings.primaryColor=null이라 색 불변.
- **온보딩(수동)**: `profiles.is_superadmin`(김현호=true)만 "회사 관리" 탭(`tab-admin-companies`). `api/admin-create-company.js`(service role, 의존성 0)가 요청자 슈퍼관리자 검증 → 회사+관리자Auth계정+프로필 생성 → 임시비번 반환. **Vercel 환경변수 `SUPABASE_SERVICE_ROLE_KEY` 필수.**
- **회사 설정(관리자 셀프서비스)**: 회사 관리자(role in ADMIN_ROLES)만 "회사 설정" 탭(`tab-company-settings`). 직원 추가(`api/company-add-user.js` — 요청자 관리자 검증 → 같은 회사에 계정 생성) / 직원 비활성(profiles.is_active) / 디자인(companies.settings brandName·primaryColor·logoUrl) / 모듈 토글. companies UPDATE는 `companies_admin_update` RLS(같은 회사 + 관리자역할). `saveModules`는 화면에 없는 기존 모듈(KLP 전체 등) 보존. migration 028.
- **로그인**: 여전히 이름 기반(name→email 매핑). ⚠️ 한계 — 회사 간 동명이인이면 `.eq('name').single()` 충돌. 향후 이메일 로그인 전환 필요(2단계).
- **범위 밖(다음 단계)**: 셀프 회원가입+자동 결제, 업종별 모듈팩(택배·문서생성 등), 랜딩. 설계·계획: `docs/superpowers/{specs,plans}/2026-07-20-multitenant-saas-*`.
- **새 테넌트 테이블 추가 시**: `company_id bigint references companies(id) not null` + `set_company_id` 트리거 + 회사 스코프 RLS 필수.

## 📁 회사 문서 (자료실, 탭 id `docs` → `#docsRoot`, `docsEnter`) — migration 083, 2026-11-19
- 회사 양식·규정·계약서 등 파일 보관 + **썸네일 바둑판**으로 미리 보기. 테이블 `company_docs`(title·category `DOC_CATS`·memo·file_path·file_name·mime·size·ext·thumb_path·pinned·created_by/updated_by, 회사 RLS·realtime). 파일은 **비공개 버킷 `company-docs`** `<company_id>/<연도>/<랜덤>.<확장자>`(한글 파일명은 DB에만), 썸네일 `<company_id>/thumbs/<랜덤>.jpg`. 화면은 1시간 서명 주소(`docsSigned`, 50분 캐시), 내려받기는 원래 파일명으로. 한 파일 50MB(서버 FILE_SIZE_LIMIT)
- 썸네일은 올릴 때 브라우저가 만듦(`docsMakeThumb`, 가로 480 JPEG): PDF 첫 장(pdf.js 3.11 cdnjs, 필요할 때만 로드) · 사진 · 엑셀 첫 시트(SheetJS → html2canvas) · 워드(파일 속 미리보기 그림 → 없으면 mammoth로 그림) · pptx(`docsPptxRender` — 슬라이드 xml의 위치대로 사진·도형 색·글자를 직접 그림, 자리표시자 위치는 레이아웃·마스터에서) · hwpx(Preview/PrvImage) · hwp(OLE `PrvImage` 스트림, `XLSX.CFB`). 못 만들면 확장자 아이콘
- 카드 누르면 크게 보기(`docsOpen`): PDF는 iframe, 사진, 엑셀 시트 탭, 워드 HTML, pptx 슬라이드 전체(간단 그림), 그 밖은 썸네일 + 내려받기. 오른쪽에 이름·분류·메모·📌 고정·새 파일로 바꾸기·삭제. 화면에 파일을 끌어다 놓아도 올라감(지금 고른 분류로, 전체면 '기타')

## 📘 회사 매뉴얼 (2026-10-16 오픈)

- **매뉴얼 마크다운 (migration 069, 2026-10-22)**: `manuals.format` 'md'|'html'. md 글은 원문 그대로 저장, 볼 때 `mnMdToHtml`(marked@12 + 맨 위 `---` 머리말은 표) → `planningSanitizeHtml`. 편집창 형식 버튼(문서/마크다운, 미리보기), 빈 편집기에 md처럼 보이는 글(`mnLooksMd`)을 붙여넣으면 자동으로 md 형식. '📋 md 복사' = 원문 복사. 카테고리 맨 앞 '스킬md'(고르면 md 형식), 'AI' 카테고리(2026-11-27 추가). 초안 10편 삭제(백업 ~/Desktop/hyunho-server/backups/manuals/)
- 메뉴 '회사 매뉴얼'(`tab-manual` → `#manualRoot`, `manualEnter()`). 테이블 `manuals`(migration 062): category·title·content(HTML)·pinned·sort_order·created_by·updated_by, company_id + RLS(회사 스코프, 직원 누구나 쓰기), realtime
- 카테고리 `MANUAL_CATS`(업무 프로세스/장비 사용법/신입 온보딩/회사 규정/기타) + 검색(제목·내용 ilike) + 📌 고정. 목록은 본문 없이, 본문은 열 때 불러옴(`_mnBody` 캐시)
- 편집기 = `mountPlanningRichEditor(…, { headers:true, imageUploader: uploadPlanningImage })` — 사진을 base64 대신 planning-images 저장소에 올려 주소만 (opts 없으면 예전처럼 base64)
- 초안 10편(sort_order·pinned)은 마이그레이션에서 KLP(company 1)에 넣음 — 실제 업무에 맞게 직원이 고쳐 쓰는 용도

## 📞 통화 기록 (2026-10-22, migration 067)
- 회사 인터넷전화(KT 070·02, 누리보이스 IP520S)를 맥미니가 자동 녹음 → 받아쓰기 → 요약 → `calls`에 저장. 대시보드 메뉴 '통화 기록'(`tab-calls` → `#callsRoot`, `callsEnter()`)은 **보기·할 일 체크·메모·확인 완료만** (통화를 만들지 않음). 직원 전원이 회사 전체 통화를 봄(현호님 결정)
- 테이블: `call_lines`(자리표 — label·staff_name·number·`number_key`=숫자만) / `calls`(line_id, direction in/out, other_number, client_id·client_name, started_at, duration_sec, answered, status recording/transcribing/summarizing/done/error, audio_path, transcript jsonb `[{start,end,who:'me'|'other',text}]`, summary, topic, todos jsonb `[{text,done,done_by,done_at}]`, memo, checked·checked_by·checked_at, `sip_call_id` 고유 → 다시 넣으면 덮어씀). 회사 스코프 RLS, realtime. 녹음은 비공개 버킷 `call-recordings` (`<company_id>/YYYY/MM/…ogg`, 화면에서 1시간짜리 서명 주소로 재생)
- `call_find_client(company, 번호)`: 거래처 DB phone·mobile·staff_mobile을 숫자만 비교 (service role 전용)
- 화면: 위 숫자 4칸(오늘 통화·확인 안 한 통화·남은 할 일·오늘 부재중 — 누르면 그 조건만) / 왼쪽 목록(자리 칩, 마지막 선택 localStorage `cl_who`, 날짜별 묶음, 최신 300건 + 더 보기) / 오른쪽 상세(녹음 재생, 요약, 할 일 체크·추가, 메모(포커스 빠질 때 저장), 녹취록 말풍선 — 시각 누르면 그 지점부터 재생). 목록은 녹취록 없이, 녹취록·녹음 주소는 열 때 불러옴(`_clDetail`)
- **상담 연결·고객 정보·할 일 보내기 (migration 068)**: calls에 contact_name·dept·title·phone·email·inquiry_title(AI가 채움) + `inquiry_id`·`inquiry_log_id`·`inquiry_link`(auto/manual/new). `call_find_inquiries(company, 회사명, 번호)` = 진행 중(정산완료·마감·보류·실패 제외) 상담을 `client_name_key` 또는 담당자 연락처로 찾음(로그인 직원은 current_company_id 우선)
  - 맥미니가 요약 직후 진행 중 상담이 **딱 1건**이면 그 상담 타임라인에 `📞 수신 전화 · 담당 · 시간\n요약\n할 일…`(direction in/out, channel 전화)을 남기고 자동 연결(auto). 다시 처리해도 이미 연결된 통화는 건너뜀
  - 화면 상세: 고객 정보 칸 6개(`CL_CONTACT_FIELDS`, 바꾸면 바로 저장 — 회사명·연락처가 바뀌면 관련 상담 다시 찾음) / 상담 카드(`callsInqCardHtml`): 연결됨 → 상담 열기(`callsOpenInquiry` = 상담·견적 탭으로)·연결 해제(타임라인 기록도 지울지 물음) / 미연결 → 후보 '이 상담에 기록'(`callsLinkInquiry`) · '＋ 새 상담으로 등록'(`callsCreateInquiry` — 고객 정보로 inquiries 신규 + 시작·통화 기록 2줄, 후보 없으면 '신규 문의' 표시) · 다른 상담 검색
  - **상담 빈 칸 채우기 (migration 081, 2026-11-12)**: 트리거 `calls_fill_inquiry_contact` — 통화가 상담에 연결되거나(자동·이 상담에 기록·새 상담) 연결된 통화의 고객 정보를 고치면 상담의 담당자·부서·직함·연락처(없으면 상대 번호, 9자리 미만 내선 제외)·이메일 **빈 칸만** 채움. 예전엔 새 상담 등록 때만 넣어서 이메일로 먼저 만든 상담에 연락처가 비었음
  - **번호부 (migration 078 `call_contacts`)**: 회사명·담당자·직함을 적으면 `callsSaveBook`이 상대 번호(숫자만 `number_key`)로 저장 + 같은 `other_number`의 다른 통화에도 바로 적용. 맥미니 `process_call.py`의 `find_book`이 새 통화에서 거래처 DB·AI 추출보다 먼저 씀. 표시 이름 `clOther` = 회사명 + 담당자 + 직함 (회사명·담당자 중 하나만 있어도 표시, 둘 다 없으면 번호)
  - 할 일 항목(jsonb)에 `assignee`(기본 = 그 자리 담당, 김관택→대표님)·`due`·`sent_at`·`daily_task_id`·`inquiry_todo_id`. 📤 보내기(`callsSendTodo`): 상담에 연결돼 있으면 `inquiry_todos` + 일일계획표(`inqTodoCreateDaily`), 아니면 `dbInsertTask`로 일일계획표에 바로(`[거래처] 할 일`, label 회사 업무) — 둘 다 받는 사람 알림. 통화 화면에서 완료 체크하면 연결된 계획표·상담 할 일도 완료(반대 방향은 동기화 안 함)
- 맥미니 처리 쪽: `~/Desktop/hyunho-server/call-recorder/process_call.py` (uv 프로젝트, Python 3.12) — 스테레오(왼쪽 우리·오른쪽 상대) 녹음을 무음 감지로 말한 구간만 잘라 mlx-whisper `large-v3-turbo` + 회사 용어 힌트로 받아쓰고, `claude -p --json-schema`(Max 구독, sonnet)로 요약·분류·할 일 → service role로 저장. 시험 녹음 만들기 `test/make_test_call.py`
- 수집(2026-10-26 가동): 단자함 TL-SG105E(192.168.0.1, DHCP 끔)를 KT 회선(1번)과 공유기 '인터넷' 포트(2번) 사이에 넣고 1번 미러링 → 5번 → 맥미니 USB 랜(en8, 192.168.0.10). LaunchAgent `com.klp.call-capture` → `call-recorder/capture.py`: dumpcap 링 버퍼(`ring/`, UDP만) + tshark로 SIP 추적 → 통화 끝나면 `rtp_to_wav.py`(G.711 A-law, 왼쪽=우리 61.75.19.93) → `process_call.py`. SIP 사용자명 `105d`+번호 끝 4자리 → 자리표. 대표번호 02-2103-5757은 4대 동시 울림 → 먼저 받은 자리가 담당, 아무도 안 받으면 부재중(line_number=대표번호). 로그 `~/Desktop/hyunho-server/logs/call-capture.log`, 처리 기록 `call-recorder/logs/calls.jsonl`. 외장하드 영구 사본: `archive.py` → `/Volumes/KLP-Backup/klp-supabase/call-recordings/YYYY/MM/<시각>_<자리>_<상대>_<구분>.ogg·.txt`(요약·할 일·녹취록), 하드가 없으면 `archive-pending/`에 두었다 다음 통화 때 옮김
- **처리 실패 알림 (migration 079, 2026-11-09)**: `calls.status`가 error가 되면 트리거 `calls_notify_error`가 김현호 카톡 나와의 채팅으로 알림(kakao 엣지 `notify`, 3시간에 한 번 — `app_config.call_error_notified_at`). 2026-11-06~09 맥미니 `claude` CLI 로그인 만료로 요약 21건 실패한 일 이후. 로그인 풀림이면 `claude auth login` 후 `call-recorder/resummarize.py`(실패 통화 전부 또는 id 지정, 녹취록으로 다시 요약·상담 기록·외장하드 사본)

## 🖥️ 맥미니 서버 (2026-10-12 이전 완료) — Supabase 자체 운영
- **왜 옮겼나**: Supabase Pro($25/월)의 **Egress(전송량) 초과**(무료 5.5GB 넘어 2026-08 요청 차단). 데이터는 작음(DB ~60MB · 사진 ~240MB · 사용자 8명). 자체 운영으로 전송량 제한 없애고 사진 화질 올리기
- **현재 구성**: 대시보드(프론트·`api/`)는 그대로 Vercel(`https://klp-work-dashboard.vercel.app`). 데이터 서버만 맥미니 → **`https://api.klpkorea.cloud`**
  - 장비: Mac mini M6 · 24GB · 256GB SSD · 회사 유선 랜(내부 IP `172.30.1.85` 공유기 고정) · 외장 SSD Samsung T9 1TB(`KLP-Backup`, 백업 전용)
  - Supabase self-host v0.8.2 (docker compose, Postgres 17.6) — 맥미니 `~/Desktop/hyunho-server/supabase` (`.env` 비밀 키 — **절대 채팅·커밋 금지**). 맥미니 전용 덮어쓰기 `docker-compose.klp.yml`: 포트는 127.0.0.1만, `restart: always`, **사진(Storage)은 Docker 볼륨 `supabase_storage-data`**(맥 폴더는 xattr 미지원이라 업로드 500 남)
  - 외부 연결 = **직접 연결**: 회사 공유기(KT, 관리 `172.30.1.254:8899`)가 80·443만 맥미니로 포트포워딩 → Caddy(HTTPS 자동 발급·갱신, 응답 압축) → 앱이 쓰는 경로(`/rest|auth|storage|realtime|functions|graphql/v1`)만 열고 나머지(Studio 관리화면 등) 404. DNS `api.klpkorea.cloud` = 회사 공인 IP A 레코드(Cloudflare 회색 구름), IP 바뀌면 `scripts/ddns.py`가 5분마다 자동 수정
    - Cloudflare Tunnel은 **예비**로만 켜 둠(한국 통신사가 무료 플랜을 LA로 보내 1~2초씩 느림). 공유기·직접 연결 장애 시 `scripts/switch-to-tunnel.sh`로 전환
    - 속도(회사 안): 데이터 조회 0.02초(클라우드 0.1~0.6초)
  - 도메인 `klpkorea.cloud`(가비아 구매, 네임서버 Cloudflare). `klpkorea.co.kr`은 아임웹 홈페이지 + Microsoft 365 메일이라 건드리지 않음
- **⚠️ DB 작업 방법 바뀜**: Supabase MCP/대시보드는 **예전 클라우드**를 가리킴 → 마이그레이션·SQL을 거기에 적용하면 운영에 반영 안 됨. 맥미니에서 `docker exec -i supabase-db psql -U postgres -d postgres < migrations/0XX_….sql` 로 적용(+ 파일은 `migrations/`에 계속 커밋). 관리 화면 Studio는 맥미니에서만 `http://127.0.0.1:8000`(아이디 supabase, 비번은 `.env`의 DASHBOARD_PASSWORD)
- **예약 작업**: pg_cron `daily-summary`(UTC 0,3,6,9,12시 = 한국 9·12·15·18·21시 → vercel `/api/daily-summary`)는 맥미니 DB에서 실행. 클라우드 쪽 같은 작업은 꺼 둠(active=false)
- **자동화 (맥미니 LaunchAgent, 스크립트는 `~/Desktop/hyunho-server/scripts/`)**
  - `backup.sh` 매일 03:30: DB 덤프 + 사진 볼륨 + 설정 → 내장 3일 · 외장 SSD 30일 · **구글 드라이브(rclone, 암호화) 14일**(hyunhobbit@gmail.com, 전용 OAuth 클라이언트 — 구글 클라우드 프로젝트 `klp-backup`). 암호 비번은 현호님이 맥미니 밖에 보관
  - `restore-test.sh` 매월 1일 04:30: 최신 백업을 임시 DB에 실제 복원해 행 수 대조
  - `monthly-update.sh` 매월 2일 05:00: 백업 성공 시에만 → 공식 `update.sh`(충돌·큰 변경 없을 때만 자동) → 정상 확인 / cloudflared·rclone 업데이트 / 옛 이미지 정리
  - `ddns.py` 5분마다(회사 IP 변경 감지). 결과·상태: `~/Desktop/hyunho-server/logs/*-status.txt`, 실패 시 맥 알림
  - 외부 감시: UptimeRobot `KLP Mac mini server`(`https://api.klpkorea.cloud/storage/v1/status`, 5분) → 메일·폰 푸시
  - 맥 설정: 잠자기 끔 · 정전 후 자동 시동 · `/bin/bash`에 전체 디스크 접근 권한(데스크탑 폴더 보호 때문 — 자동 작업은 bash로 실행)
- **이전 기록 (2026-10-12)**: 리허설(`macmini-preview` 브랜치·Vercel 미리보기)로 로그인·상담·사진 업로드·realtime·회사 안팎 접속 확인 → 16:12~16:16 실제 이전(직원 입력 중지 → `migrate-db.sh` 최종 복사 + `verify-db.sh` 전부 일치 → 사진 148개 → 커밋 `26aee72`로 URL/anon key 교체 + Vercel Production env 3개 교체). 데이터 안의 클라우드 사진 주소(planning_posts.images·market_db.image·meetings.content)는 `api.klpkorea.cloud`로 바꿈. 직원 재로그인 1회
  - Supabase는 2026-10-12 **Free로 다운그레이드**. 최종 보관본: 외장 SSD `klp-supabase/archive/cloud-final-20261012`(전체 덤프 + 사진). 클라우드는 곧 자동 일시정지(90일 내 복구 가능) → 몇 달 안정 운영 후 프로젝트 삭제
  - 되돌리기(비상): 커밋 26aee72 되돌림 + Vercel Production env를 클라우드 값으로 + 클라우드 프로젝트 재개·cron 다시 켜기 + 맥미니 cron 끄기 (단, 이전 이후 맥미니에 쌓인 데이터는 클라우드로 옮겨야 함)
- **남은 개선**: ⑧ 사진 업로드 축소 기준 올리고 목록은 썸네일 — 특히 `planning_posts select=*`(본문 base64 사진 3.7MB를 목록에서 두 번 받음)·`products select=id,image`(base64 2.1MB)가 폰에서 첫 화면을 느리게 함 → 목록은 본문 빼고, 사진은 Storage+썸네일로. 리허설 때 덮어쓴 옛 사진 사본이 Storage 볼륨에 남아 있음(백업 241→465MB) — 정리 필요

## 🧾 세무·손익 (매입매출 > 세무·손익, 탭 id `tax`) — migration 081, 2026-11-10
- 설계·조사: `docs/tax-prep-plan-2026-11.md` (2025 결산·이카운트 조사·세무 달력·단계). 권한 = 자금확인과 같은 3명(`cashCanAccess`, DB `tax_can_access()` — RLS로도 막음)
- **데이터 흐름**: 버튼 `이카운트에서 가져오기`(`taxQueueImport`) → `aside_jobs` 한 줄(kind `ecount_ledger_import`, payload `{from,to}`만, 사람이 넣는 줄은 RLS로 queued·auto=false만) → 맥미니 **`~/Desktop/hyunho-server/tax-worker/worker.mjs`**(LaunchAgent `com.klp.tax-worker`, 로그 `~/Library/Logs/hyunho-server/tax-worker.log`)가 5초마다 확인 → 고정 지시문으로 `aside mcp` exec(대시보드 전용 Aside 채팅, id는 `tax-worker/data/state.json`) → Aside가 이카운트 회계 I › 장부 › 매입/매출장 엑셀을 세션 tmp에 저장하고 `FILE: 경로` 회신 → 작업기가 `ledger.mjs`로 읽어 **엑셀 월계·누계와 대조**(다르면 넣지 않음) → `tax_ledger_replace` RPC(같은 기간 ecount 행 지우고 넣기) → 상태 done/error. 화면은 realtime으로 바뀜. 실패하면 김현호 카톡(3시간에 한 번). 작업기가 매일 06시 이후 첫 확인 때 `작년 1/1~오늘` 자동 가져오기를 스스로 줄 세움. 한 건 약 3분(2026-11-10 첫 실행 1,001건)
- 지시문은 작업기 안 `JOBS`에만 — 대시보드에서 자유 문장을 보내지 않음. 새 작업 종류는 `aside_jobs_kind_check` 제약 + `JOBS`에 함께 추가. 계산서 발행은 다음 단계(발행 준비 → 승인 두 작업으로)
- **카드 사용 내역 (migration 082)**: kind `ecount_card_import` — Aside가 이카운트 회계 I › 계좌/카드 › 카드매입조회 '전체' 탭 엑셀(시트 `카드매입내역조회`, 열 일시·카드명·거래업체명·총금액(부가세 포함)·부가세·상대계정코드·상대계정명·상태·전표종류·전표번호, 합계 줄 없음)을 받아 `tax_ledger`(source 'card', side purchase, supply = 총금액−부가세, `card_name`·`post_status`·`voucher`·`account`=상대계정명)로. 버튼·매일 자동 모두 매입/매출장과 카드 두 작업을 같이 줄 세움. 이카운트 카드 연동(2026-11-10): BC 인증정보 '비씨카드'에 법인카드-3905·비씨이현주2972·사장님비씨카드 등록(정상조회 중, BC는 전날분까지). 1968·하이패스 3912·현대카드 2704는 미등록
  - 화면: 월별 표 '카드' 열, 이익 = 매출 − 매입 − `cardExtra` − 고정비 (`cardExtra` = 카드 − 이미 매입/매출장에 '카드' 유형으로 잡힌 매입 → 두 번 빼지 않음). 부가세 카드엔 회계반영 안 된 카드 부가세만 '미반영 카드 부가세'(납부액에선 안 뺌). '카드 사용' 카드(카드별·계정별·많이 쓴 곳), 지금 챙길 것에 미반영 건수
  - 작업기는 Aside 채팅이 빈 답('(no answer)')으로 굳으면 새 채팅으로 한 번 더 시도(2026-11-10 실제로 있었음), 게이트웨이 502/503은 3번까지 재시도
- `엑셀 올리기`(`taxUploadExcel`)는 같은 규칙의 `taxParseEcountLedger`(= `tax-worker/ledger.mjs`, **고치면 둘 다**)로 직접 넣기
- 테이블: `tax_ledger`(txn_date, doc_no '2025/01/02 -1', side sales/purchase, kind 유형명, e_kind 전자구분, partner, detail, supply, vat — 착오는 음수, source ecount/manual/receipt/card/bank) / `tax_fixed_costs`(월 고정비, start_month~end_month) / `tax_settings`(baseline = 2025·2024 결산 숫자, settings = `ecount_imported_at/_range/_rows`) / `aside_jobs`
- 화면: 숫자 5칸(이번 부가세 신고기간 예상 = 매출세액−매입세액, 매출·매입 = 오늘 날짜까지 작년 같은 날짜와 비교, 매출−매입−고정비, 다음 세무 일정) / 월별 표(재고 변화 미반영 안내) / 지금 챙길 것(규칙 점검) / 세무 달력(`taxCalendar`, 주말이면 다음 월요일, 공휴일 미반영) / 부가세 4기간 / 큰 거래처 / 작년 결산 vs 이카운트 매출 차이. 고정비 창 `taxOpenFixed`
- ⚠️ 이카운트 매입/매출장 매출(2025: 3.95억)은 결산 매출(6.70억)보다 2.75억 적음 — 장부 밖 매출(쇼핑몰·카드·해외 추정) 확인 필요. 이카운트 회계(손익계산서)는 정리 안 된 상태라 쓰지 않음

## 🛍️ 해외 쇼핑몰 (매입매출 > 해외 쇼핑몰, 탭 id `gshop`) — migration 086, 2026-11-26
- Etsy·Shopify·eBay(+기타) B2C 주문. 권한 = 세무·손익과 같은 3명(`cashCanAccess`, RLS `tax_can_access()`)
- 테이블: `global_shop_orders`(order_date, shop, order_no — unique(company_id, shop, order_no), buyer, country, items, qty, currency, sale_amount = 구매자가 낸 돈(상품+배송비, 할인 뺌, 판매세 제외), shipping_charged(참고), fee_amount(비면 수수료율로 예상), refund_amount, fx_rate(넣을 때 설정 환율), ship_cost_krw(우리가 낸 실제 배송비, 비면 '미입력'), status 정상/환불/취소, tracking, memo, source csv/manual) / `global_shop_settings.settings` = `{fx:{USD:..}, fee:{Etsy:%..}}` (기본 수수료율 Etsy 16·Shopify 4·eBay 13.5 — `GS_FEE_DEFAULT`, 2026-11-26 실제 221건 기준으로 10·3.5에서 바꿈, DB 설정도 같이). 화면 맨 위 `수수료율 안내`(index.html `.gs-feeinfo`, 접힘) = Aside가 9/1~11/26 실제 명세서로 낸 숫자 — 다시 계산하면 이 상자 글을 고침
- **예상 마진 = (판매액 − 수수료 − 환불) × 환율 − 실제 배송비** — 상품 원가는 빼지 않음
- **판매세 `sales_tax` (migration 089, 088의 tax_krw는 지움)**: Etsy 영수증 Item total + Shipping price + Sales tax = Order total. 판매세는 구매자가 내고 쇼핑몰이 대신 냄(Etsy: 'collects CA State sales tax on your behalf') → **매출·마진에 넣지 않고 기록·대조만**. 입력 창 배송비 옆 칸(외화) + '주문 합계'(영수증 Order total과 대조) 표시, 주문 표 판매액 아래 '판매세 … 별도'. CSV: Etsy Sales Tax·Shopify Taxes·eBay eBay Collected Tax를 저장 (현호님 결정). 환불 상태인데 환불액이 0이면 전액 환불로, 취소는 0
- **월별 비교 그래프(2026-11-26, `gsRenderChart`, `#gsChart` = 수수료율 안내와 숫자 칸 사이)**: 분기·연에서 달이 2개 이상일 때만. 쇼핑몰별 매출 쌓은 막대(Etsy 주황·Shopify 청록·eBay 파랑·기타 노랑 — dataviz 검증, 다크는 별도 색) + 예상 마진 선, 원화 축 하나. 첫 주문 전 빈 달은 뺌. 마우스를 올리면 그 달 쇼핑몰별·수수료·배송비·마진, 누르면 그 달 일별로
- **기간 선택(2026-11-26)**: 월별·분기별·연별 버튼(`gsSetMode`) + 기간 목록(`gsPeriod`, 2024년부터). `_gsMode`/`_gsKey`(YYYY-MM·YYYY-Q4·YYYY), `gsRange()`. 월별 = 일별 표, 분기·연 = 월별 표(`gsMonthlyHtml`, 달 누르면 그 달 일별로 `gsPickMonth`). 주문 표 수수료 아래 판매액 대비 %(예상이면 '예상 n%'), 상태 열은 없애고 환불·취소는 쇼핑몰 배지 옆에 표시, 버튼 '수정'
- 화면: 숫자 5칸(월 매출·주문·수수료·배송비 + 미입력 건수·예상 마진) / 일별 표(쇼핑몰별 열, 주문 없는 날도 표시, 날짜 누르면 그날 주문만) / 주문 표(배송비 칸에서 바로 입력 `gsSaveShip`, 고치기 창 `gsOpenEdit`) / 환율·수수료 창(`gsOpenSettings`, 저장 때 이번 달 주문 환율도 바꿀지 물음)
- **CSV 올리기 `gsUpload`** (Aside도 이 버튼으로 올림): 머리줄로 종류를 알아봄(`gsParseTable`) — Etsy Orders(Sale Date·Order ID·Order Total−Sales Tax, Adjusted Order Total로 환불) / Etsy Order Items(Item Name → 상품명·수량만 채움) / Shopify Orders(Name 기준 여러 줄 묶음, Total−Taxes, Refunded Amount, Cancelled at) / eBay Orders report(앞 빈 줄·끝 'record(s) downloaded' 건너뜀, Order Number로 묶어 Total Price−eBay Collected Tax 합). 날짜는 MM/DD/YY·Nov-25-26·ISO. **이미 있는 주문은 쇼핑몰 칸만 고치고 배송비·수수료·환율·메모는 그대로**. 설정에 없는 통화는 환율을 물어봄
- **주문 추가·고치기 창(2026-11-26 현호님 요청으로 단순화, migration 087 phone·email)**: 주문(날짜·쇼핑몰·주문번호·상품) / 구매자(이름·나라·전화번호·이메일) / 금액(통화·환율 + 상품 판매 가격·배송비(구매자가 낸)·수수료·실제 배송비(원)). sale_amount = 상품 가격 + 배송비로 저장. 수량·상태·환불·운송장·메모는 창에서 뺌 — 고칠 때 원래 값 유지(CSV로만 채워짐). CSV의 Email·Phone도 읽고, 비어 있으면 적어 둔 값 유지
- ⚠️ 실제 쇼핑몰 CSV로는 아직 시험 안 함(2026-11-26, 가짜 CSV로만) — 첫 실제 파일에서 열 이름이 다르면 `gsParseTable`의 이름 목록에 추가

- **상품별 판매 (2026-11-27)**: `gsProductsHtml` — 기간 안 상품을 판매 수량 순으로(쇼핑몰별 막대). 긴 상품명은 `GS_PRODUCT_DEFAULT` 규칙(키워드 단어가 모두 들어 있으면 → 짧은 이름, 위에서부터 먼저 맞는 것)으로 묶음. 사용자가 **이름 정리** 창에서 바꾸면 `global_shop_settings.settings.products`(=[{k,name}])에 저장되고 기본값 대신 씀. `gsSplitItems`: 여러 상품은 Shopify " | ", Etsy ", "로 이어 붙어 오고(상품명 안 쉼표는 양쪽이 둘 다 규칙에 맞을 때만 나눔), `×N`은 수량. 취소·전액 환불은 뺌, 여러 상품 주문 매출은 수량대로 나눔. 주문 표 상품 칸도 짧은 이름으로 보여 줌(원래 이름은 마우스 올리면).
## 🌏 해외 소싱 — 알리바바 소싱 현황 (매입매출 > 해외 소싱, 탭 id `sourcing`) — migration 071 (070 대체), 2026-10-27
- **목적**: Aside 요구사항 md(2026-10-27) — 제품(소싱 건) → 업체 → 견적·샘플·대화·할 일을 한 화면에서 비교·추적. 결제·주문은 사람이 알리바바에서 직접, 여기선 상태만. 담당 기본 김현호. 시각은 한국시간 + 확인 시각
- **테이블**(맥미니 DB, 회사 RLS·realtime, 하위 변경 시 `sourcing_touch_project`가 소싱 건 updated_at 갱신): `sourcing_projects`(title, status 업체 탐색/견적 수집/샘플 진행/샘플 확인/본주문/완료/보류, linked_project_id→planning_projects, linked_client, spec jsonb{qty_lines[{label,qty}], material,size,thickness,finish,color,logo,parts,packaging,due(필요 시기),budget(예산),etc(요청 사항)} — 새 소싱 건은 `scNewForm`(고객사·상품·수량·필요 시기·예산·요청 사항만), spec_history[{at,text,by}], images, rate·rate_date, assignee, domestic_id) / `sourcing_suppliers`(company, contact_name, location·biz_type ''/제작업체/에이전시 (migration 072), product_url 필수, years, rating(상품 페이지 평점&리뷰)·store_reviews·kr_reviews·rating_checked_at, response_time, ontime_rate, channel chat/form/form_failed, status 문의함/답변 대기/견적 받음/선정/제외) / `sourcing_quotes`(옵션 줄: option_label, unit_price_usd, qty, total_usd(비면 단가×수량), mold/sample fee, sample_refundable, sample_days, production_days, shipping_note, basis_note, quoted_at, images) / `sourcing_messages`(sent_at, direction in/out, original_text, summary_ko, quoted_text, attachments[{url,name,type}], read_status, checked_at) / `sourcing_samples`(description, amount_usd, order_status 결제 대기~수령, paid_at/by, promised_ship, eta, pickup, draft_status, logo_file) / `sourcing_todos`(kind question/task, asked_at, due, assignee, needs_decision, answer, done)
- **화면**: 위 요약(답할 질문·결제 대기·이번 주 샘플 도착·진행 중) / 왼쪽 목록(대표 사진, 상태, 업체 n/견적 n, 최저 총액·업체, 선정, 빨간 질문 배지, 마지막 업데이트, 필터 상태·프로젝트·답 필요만) / 상세: 선정 → 국내 연결, `💬 채팅 붙여넣기`(원문·요약·인용·첨부, '업체 질문' 체크 시 할 일·질문에도) + 탭 ① 사양(변경 이력) ② 업체 비교(`scSupSum`: 옵션 줄 합 = 본주문 총액, 최저 초록, ⚠ basis_note, 링크 없음 빨강, 마지막 연락 3일+ 노랑, 헤더 정렬, html2canvas로 PNG 저장) ③ 대화·기록 ④ 샘플·결제 ⑤ 할 일·질문
- **첨부**: `scUpload` → planning-images 버킷 `sourcing/` 경로(원본 그대로) — 매일 백업(사진 볼륨) 포함
- **국내 연결**: 선정 업체 → `scCreateDomestic`/`scLinkExisting` — `scSupplierPatch`가 supplier_overseas{unit = 총액÷수량, rate, extras 금형비} + supplier_revenue(`ovsCalc`). 해외 거래처 DB에 없으면 추가
- **업체 평가 (migration 080, 2026-11-10)**: `sourcing_reviews`(company·`company_key`·verdict 추천/보통/주의/거래 안 함·body 글·project_id·supplier_id·author). 소싱 건마다 업체 행이 따로라 **업체 이름 기준**으로 모음(`scCoKey`: 괄호·Co.,Ltd·기호 제거, 소문자). 업체 비교표 행에 `평가` 버튼 + 평가가 있으면 이름 아래 배지(가장 나쁜 평가 색, `scReviewBadge`) → `scReviewForm`(쓰기·고치기·지우기, 다른 평가 목록). 업체 추가·편집 창에서 업체명을 적으면 예전 평가를 바로 보여 줌(`scReviewWarnHtml`). 업체를 '제외'로 바꾸면 평가 남길지 물어봄
- 참고: Aside는 10/26부터 펀딩 프로젝트 #33(옥탄) 글로도 알리바바 진행을 남김 (planning_posts 90~92)

## 프로젝트 진행사항 (국내)
- **매출/매입 통합 단일 행**: 매출처 정보 + 매입처 상세(작업요청서용)를 한 프로젝트 행에 함께 저장
- 신규/편집 모달에서 매입처명 입력 시 주황색 🏭 매입처 상세 카드가 펼쳐짐 (매입 단가·VAT·인쇄비·포장비)
- 매출액/매입액은 `단가 × 수량 + 인쇄비 환산 + 포장비 환산` 합산 (VAT, 1개당/일괄 적용)
- 마진 = `revenue - supplier_revenue`
- **해외 매입 (달러) — migration 059, 2026-10-08**: 매입처 카드 맨 위 `🌏 해외 매입` 체크(새로·편집 창 공통 `ovsBoxHtml(P)`, P = 'newProject'|'editProject', 상태 `_ovs[P]`). 켜면 국내용 단가·VAT·인쇄·포장·배송(`#{P}SupDom`)을 숨기고 달러 칸: 외화 단가·견적 환율(마지막 값 localStorage `ovs_rate`) / 부대비용 줄(국제 운송비·관세·통관·송금 수수료·국내 운송비·금형비·직접, 원 또는 $) / 수입 부가세(비우면 자동 10%) / 송금 기록 줄(선금·잔금·일괄·추가 × 달러·그날 환율·날짜 — 회차·비율은 그때그때, 잔금·일괄 버튼은 남은 금액 자동)
  - 저장: `projects_domestic.supplier_overseas` jsonb `{cur:'USD', unit, rate, extras:[{name,amt,cur}], ivat|null, pays:[{kind,usd,rate,date}]}` + `supplier_revenue` = `ovsCalc` 원화 합계(송금한 달러는 그날 환율, 남은 달러는 견적 환율 + 부대비용 + 수입 부가세 — 국내 매입액처럼 VAT 포함 기준이라 마진 비교 그대로), `supplier_unit_price` = 원화 환산 단가(작업요청서 만들기 조건 충족용), 국내 인쇄·포장·배송 매입 칸은 0/빈 값. 매입액 내역에 '환율 차이(견적 대비)' 표시
  - **견적에도 해외 매입 (migration 084, 2026-11-24)**: `projects_temp.supplier_overseas` (같은 모양, pays는 항상 빈 배열 — 송금 기록은 국내에서). 견적 편집 창(`openTempGroupEdit`) 매입 칸에 매입처·담당자 + `ovsBoxHtml('tgo'+i, …, {noPays:true})`, 실시간 계산 `tgoCalc`, 입력 읽기 `tgeReadItem`(저장·계산 공통). 매입 계산 `calcTempSupRevenueWithVat`/`calcTempGroupSupRevenue`는 `p.supplierOverseas`가 있으면 `ovsCalc`만 씀(국내 부대비용·추가비용 매입은 빠짐, 값은 보존). 국내 등록(`transferGroupToDomestic`)은 `tgoDomesticFields`로 그대로 넘김. 이미 등록된 견적을 바꾸면 `tgoSyncDomestic`이 국내에도 넣을지 물음(송금 기록 있으면 안 건드림). 업체가 거래처 DB에 없으면 `clients_overseas`에 먼저 추가
  - 매입처 이름이 해외 거래처 DB(`clients_overseas`, `clientNameKey` 비교)에 있으면 자동으로 켜짐(`ovsMaybeAuto`, 사람이 직접 끈 뒤엔 안 켬). 상담 국내 진행 카드에 `🌏 $단가` 표시
  - **해외 PO 5차 (2026-10-08 공장·내부 피드백)**: ① 진행 단계 그래프는 문서에서 뺌(입력 화면에만 — 내부 확인용) ② A4 인쇄용으로 글자 전반 키움(제목 28·값 16~18·사양 13.5) ③ **바탕색 전부 없앰**(잉크 절약 — 테두리·글자색만, 푸터도 줄+글자) ④ 쪽 구성 고정: **1쪽 SUMMARY**(TO·ATTN·FROM / ITEM NO.·MODEL·DELIVERY DATE 표 + 주문 조건 + 사진 + 번호 문구) → **SPECIFICATION**(2단 카드, 넘치면 CONT., 끝에 ARTWORK FILES·REMARKS) → **DESIGN DETAIL** 쪽들 ⑤ SUMMARY 문구 자동 번호(1. 2. …, 강조=빨강 굵게 밑줄) ⑥ 'We need to receive by…' 자동 문구 없앰(`poNeedText`는 직접 적은 need_text만, 자동 문장은 `poNeedTextAuto`로 남겨 둠) ⑦ QUANTITY·PRICE·DELIVERY 그룹(`poIsOrderGroup`)은 사양표에서 빼서 SUMMARY에 크게(그룹별 빨간 테두리 상자, 첫 줄 17px 빨강, 적은 칸만) — 입력 화면도 '📦 주문 조건' 칸으로 분리. 긴 값은 두 줄(사양 `rowH` 24자 넘으면 46px)
    - 6차: 1쪽 위 정보를 **한 표로 압축**(줄 높이 44, 값 14.5px) — TO·ATTN·FROM / ITEM NO.·MODEL·DELIVERY DATE 아래에 'ORDER TERMS' 줄을 이어 붙이고 주문 조건 칸을 한 줄 4칸으로 흘려 배치(그룹 첫 줄 = 주문 수량·단가·출고일 먼저·빨강, 긴 값 2칸, 마지막 칸이 남은 폭 채움). SUMMARY 사진이 남는 높이를 채움(최대 600)
    - 7차: 위 표의 DELIVERY DATE 칸은 빼고(ITEM NO. | MODEL NAME 두 칸), ORDER TERMS 첫 줄(높이 62) = 주문 수량 · 단가(18px) · **DELIVERY DATE**(= 기본 정보 납기일 `need_by`, 24px 빨강 + 빨간 테두리 칸 2칸 폭). 기본 DELIVERY 그룹에서 SHIP DATE (ETD) 뺌 — 예전 PO의 SHIP DATE 값은 납기일이 비었을 때만 DELIVERY DATE로 씀. SUMMARY 강조 밑줄은 문구에만(번호 제외)
    - 8차 (실제 인쇄 피드백): 옅은 회색 선이 인쇄에서 안 보여 선 색 진하게(LN #7a7a7a · LN2 #9e9e9e). 사진은 원본 크기를 읽어(`poImgDim`) 칸 안에서 **가장 크게 키워서** 그림(`poFitStyle` — html2canvas가 object-fit을 못 써서 직접 계산, 작은 원본도 꽉 차게). SUMMARY 번호 목록 위 제목 `IMPORTANT NOTES — MUST BE FOLLOWED`(현호님 선택)
    - SUMMARY '지난번 주문과 동일'(`PO_LAST_ORDER`)을 고르면 옆에 **지난 주문 달**(type=month, `l.date` 'YYYY-MM') 칸 → 문서엔 `SAME AS BEFORE (LAST ORDER: SEPTEMBER 2026)`(`poLineText`)
    - DESIGN DETAIL 큰 강조 문구도 선택(`PO_HEAD_OPT`): 없음 / SAME AS SAMPLE / SAME AS LAST ORDER(+ 지난 주문 달 `pg.hl_date` → 'SAME AS LAST ORDER (SEPTEMBER 2026)', `poHeadText`) / 기타 직접 입력(`pg._hother`)
    - 1쪽 위: 받는 곳·품번 표와 ORDER TERMS 표를 **따로**(사이 간격 + 'ORDER TERMS'는 막대 없는 작은 빨간 글씨 이름표 — 쪽 제목 SUMMARY의 빨간 막대와 구분. 붙어 있으면 입력칸처럼 보였음)
    - 단락 번호: 빨간 막대 대신 로마 숫자 — `I. SUMMARY`, `II. WATCH SPECIFICATION`, 상세 페이지 `III-1 DETAIL : CASE`, `III-2 DETAIL : …` (`secTitle(t,sub,num)`)
    - 글씨 키움 2차(인쇄 피드백): 단락 제목 30px(설명은 오른쪽 끝), 머리 아래 여백 20→8, 1쪽 표 줄 54px·값 17~19px·라벨 12px, ORDER TERMS 첫 줄 78px(수량·단가 23px, DELIVERY DATE 31px), 사양표 줄 34px(긴 값 58px, 20자 넘으면 두 줄)·값 16.5px·라벨 13px·그룹 17px. 원본 파일·REMARKS 상자를 압축(QR 88px)해 사양표 쪽에 같이 들어가게
    - SUMMARY 줄 순서: ↑↓ 버튼으로 바꾸기, ★ 강조를 켜고 끌 때마다 강조한 줄이 위로 모임(묶음 안 순서 유지)
  - **PO 번호 (migration 085, 2026-11-24)**: `confirmations.po_seq` — 해외 PO를 저장하면 트리거 `trg_zz_po_seq`가 회사별 `po_counters`에서 1부터 연달아 매김(앱에서 못 바꿈, 지운 번호 재사용 안 함). 문서 머리 오른쪽 = `P.O. NO. PO-0001`(`poNoText`), 표 안·쪽 아래 ITEM NO.는 품번 그대로. 문서번호(doc_number)는 디확 연결용이라 그대로. 단가 조건 `po.price_term`(새 PO 기본 'EXW') → 이름에 UNIT PRICE가 든 칸 이름표 뒤 '(EXW)', 예전 PO는 빈 값
  - **해외 매입 건 = 작업요청서 대신 해외 PO (2026-10-08)**: `isOvsProject(p)` = 해외 매입 정보(supplier_overseas) 있음 또는 매입처가 해외 거래처 DB(`ovsClientKeys()` 캐시, `clientNameKey`)에 있음. 그러면 — 상담 국내 진행 카드 둘째 칸 = **해외 PO** 미리보기(`inqDocTileHtml(p,'po')`, 캐시 키 'po:프로젝트id'), 지금 할 일 작업요청 단계 = '해외 공장에 PO를 보내세요' + `po:` 버튼, `wr:` 동작도 po로, 보내기 메뉴 공장 줄 = 🌏 해외 PO, 국내 상세 = 작업요청서 칸 → '해외 PO' 칸(`renderProjectPoArea`, #view- iframe + 열기·PDF) · '작업요청서 만들기' 버튼 → '🌏 해외 PO 만들기·열기'(`createDocFromProject(id,'wr')`가 `openProjectPo`로 넘김)
    - 찾기 `findProjectPoNumber(p)`: status '해외작업요청서' 중 `디확번호_E%` 또는 `extra.project_id = 프로젝트 id`. 없으면 `doc-generator.html#po-new-pj-프로젝트id` → `poApplyProject`(디확 있으면 `poApplyDc`, 없으면 매입처=TO·담당=ATTN(비면 해외 거래처 DB contact_name, `poFillAttn`)·품목·수량·USD 단가·납기) + `po.project_id` 저장
    - 크게 보기: `#render-`가 해외 PO면 `poDocOptions`(모든 쪽을 세로로 이은 그림, scale 1.6) → `viewSavedDoc`에서 보내기·PDF·JPG 대신 '문서 생성기에서 열기'. `#view-`도 해외 PO 지원(`fitEmbedToViewport`가 `#poDocEl`을 통째로 scale → 칸 폭에 맞춰 첫 장만 보임)
  - **해외 PO 사양 — 손목/회중 + 선택지 (2026-10-08 4차)**: `po.watch_type` wrist(⌚ STRAP: TYPE/MATERIAL·COLOR·SIZE·BUCKLE, CASE에 WATER RESISTANCE) / pocket(🕰️ CHAIN: TYPE·LENGTH·PLATING/COLOR·CLIP, CASE에 CASE TYPE). `poSetWatchType`이 줄↔체인 그룹을 바꿔 끼우고 적은 값은 `po._alt`에 기억. 문서 사양 제목 = 'WRIST/POCKET WATCH SPECIFICATION'. 보편 항목은 `PO_OPT[항목]` = [영어(문서), 한글(화면)] 선택 → '한글 · English'로 보이고 문서엔 영어, 목록에 없으면 '기타 (직접 입력)'(`r._other`) → 글칸. 선택지 없는 칸(크기·수량·금액·날짜)은 `PO_PH` 예시. DELIVERY에 INCOTERMS(DDP/DAP/EXW/FOB) 추가. CASE에 `CASE BACK MATERIAL`(뒷판 소재 — 케이스와 같음·SUS316L/304·합금·황동·티타늄·투명 유리) — CASE BACK은 각인·인쇄·뒷판 방식, 예전 PO는 열 때 줄 자동 추가
  - SUMMARY 줄도 선택: `PO_SUM_OPT`(샘플과 동일 SAME AS SAMPLE / 지난번 주문과 동일 SAME AS BEFORE (LAST ORDER) / 한국 시간 SET TO KOREAN TIME (GMT+9) / 케이스 MADE IN CHINA 실크 6mm) + '기타'(`l._other`) → 직접 입력. 회중 CASE TYPE은 풀커버(Full cover)·윈도우커버(Window cover) — 예전 Hunter 값은 열 때 바꿈
  - **해외 PO (2026-10-08 3차 — 현호님 피드백)**: PO = Purchase Order(발주서) → 문서 제목 `PURCHASE ORDER`, 메뉴·버튼 이름 `🌏 해외 PO`(DB status는 그대로 '해외작업요청서'). 진행 단계는 **그래프**(원 3개를 선으로 잇고 지난 단계 ✓ CONFIRMED·날짜, 지금 IN PROGRESS, 다음 NEXT — 단계 날짜 = 컨펌 날짜, 새 문서 기본 '3D GRAPHIC'). 칸 이름: TO=받는 회사·ATTN=받는 사람·FROM=보내는 사람 이름만 / 품번=`ITEM NO.` / 모델명=`MODEL NAME` / 납기일=`DELIVERY DATE`. SUMMARY 글은 한 줄씩 입력(`summary.lines [{t,hl}]`, Enter=다음 줄, ★ 강조=빨간 띠 굵게; 예전 `summary.notes`는 열 때 강조 줄로 옮김). 사양 기본 그룹을 시계 공장 기준으로 다시 짬(`poDefaultSpec`: CASE 7·DIAL 4·HANDS 2·MOVEMENT 3·STRAP 4·PACKAGING 4·QUANTITY 3·PRICE 4·DELIVERY 4·QC 2, 칸마다 예시 `PO_PH`), 줄마다 ★ 강조(`rows[].hl`), 새 문서는 '빈 항목 빼기' 기본 켬, 문서에선 **2단 그룹 카드**(`pack`: 그 쪽에 들어갈 그룹 수를 정한 뒤 순서대로 두 단 높이가 비슷하게 나눔 — 이어지는 쪽에서 왼쪽만 길고 오른쪽이 비던 문제 2026-10-08 수정, 넘치면 다음 쪽)
  - **해외 작업요청서 (영문 Order Sheet, 2026-10-08)**: 문서 생성기 네 번째 모드 `🌏 해외 작업요청서`(`switchMode('po')`, 빨강 #E11D24). confirmations `status='해외작업요청서'`, 문서번호 `디확번호_E1…`/`POYYMMDD-N`, 값 전부 `extra`(= 전역 `po`: po_no·rev·date·to·attn·from(localStorage `po_from`)·model·stage(g3d/sample/order)+stage_dates·need_by/need_text·summary{imgs[{key,cap}],notes}·spec[{g,hl,rows[{k,v}]}]·hide_empty·files[{name,note}]·link·remarks·pages[{title,headline,file,notes,imgs}]), 사진은 `images_data.po {key:dataURL}`(1300px)
    - **디자인 = 디확·작지 결 (2026-10-08 개편, 현호님 요청)**: 머리 `OVERSEAS ORDER SHEET · WORK ORDER` + 로고·NO.·Rev·날짜, 빨강 그라데이션 줄, 진행 단계 3칸(지난 ✓ 베이지, 지금 빨강), 베이지 카드 2줄(TO·ATTN·FROM / STYLE·MODEL·REQUIRED BY), SUMMARY는 연회색 상자+빨강 이름표, 사양표·ARTWORK FILES·REMARKS는 둥근 표, 상세 페이지는 빨간 막대 제목+강조 상자+사진 카드, 쪽마다 검은 푸터(로고·영문 주소·PAGE n/N). 쪽 나눔은 `usable` 높이 계산
    - (처음 버전 구성 — 아래 내용은 그대로) 문서(여러 장, `buildPoDoc` async): 1쪽 = 로고·PO번호(빨강)·Rev / ORDER PROCESS 3단계(지난 단계 ✓, 지금 단계 검정) / DATE·TO·STYLE·MODEL·ATTN·FROM 밑줄 / SUMMARY 상자(사진 최대 4 + 빨간 요청 줄 + 'We need to receive by November 6th' 자동 영어 날짜) / WATCH SPECIFICATION 표(그룹 rowspan, 강조 그룹 빨강, 빈 칸 '-', 넘치면 'CONT.' 쪽으로) → ARTWORK FILES(파일 이름·설명·다운로드 링크 + QR — qrcodejs cdnjs 지연 로드) + REMARKS → 상세 페이지(제목·큰 강조 문구·사진 1~4 + 설명·빨간 요청·'Artwork file:' 줄). 쪽마다 바닥글 PAGE n/N
    - 기본 사양 그룹(`poDefaultSpec`): CASE(SIZE·MATERIAL·PLATING·LOGO·CASE BACK·CROWN·CRYSTAL) / DIAL / HANDS / STRAP·CHAIN / MOVEMENT·BATTERY / PACKAGING(BOX·WARRANTY·MARKING) / QUANTITY·PRICE(PAYMENT TERMS)·DELIVERY(SHIPPING·SHIP TO) — 빨강. 칸마다 예시(`PO_PH`)
    - 원본 AI 파일은 문서에 못 넣으니 **ARTWORK FILES**에 파일 이름 + 링크(QR)로 표시. `✨ 파일 이름 자동` = `PO번호_부위_v리비전.ai`(상세 페이지 file 칸도 채움). 수정본 보낼 땐 Revision
    - 디자인확인서 불러오기(`poApplyDc`, 연동 창 `_linkFor='po'`) → MODEL·ORDER 수량·납기·대표 사진 + 연결된 국내 프로젝트의 매입처(TO)·담당(ATTN)·해외 매입 단가(UNIT USD). 대시보드 상담 국내 진행 카드에 해외 매입 건이면 `🌏 해외 작업요청서` 버튼(있으면 `#edit-`, 없으면 `#po-new-디확번호`)
    - 출력: PDF(전체 쪽), JPG(쪽마다), 인쇄. 보내기(메일)는 아직 없음

- **추가 공급처 (migration 073, 2026-10-27)**: 디확은 하나인데 여러 곳에 발주할 때(예: 더모아 회중시계 = KODA 해외 PO + 하나케이스 패키지박스 작업요청서). `projects_domestic.extra_suppliers` jsonb `[{k,name,contact,item,qty,unit_price,vat,etc,memo}]`, 금액 = (단가×수량+기타 일괄) ×1.1(VAT 별도일 때) — `xsTotal`. **supplier_revenue = 주 매입처 + 추가 공급처 합계**(마진 그대로 계산)
  - 편집 창 매입처 카드 안 `🏭 추가 공급처` 칸(`xsBoxHtml`/`xsRenderRows`, 상태 `_xs.editProject`) — `calcEditSupplierTotal` 끝에서 `xsApplyTotal`이 매입액·내역·마진에 더함. 새 프로젝트 창엔 없음(만든 뒤 편집에서)
  - 작업요청서 ↔ 공급처 연결 = 문서번호 `디확번호_N` 중 받는 곳(company_name)이 공급처 이름과 같은 것(`xsFindWr`, `clientNameKey`). 주 매입처 작업요청서 찾기(`createDocFromProject` wr, `inqSavedDocNumber` wr)는 추가 공급처 이름의 문서를 뺌
  - 국내 상세: 매입 상세에 공급처별 줄 + `🏭 추가 공급처 발주` 카드(작업요청서 번호·열기/만들기, `xsFillDetail`). 상담 국내 진행 카드: `🏭 추가 공급처` 버튼(`xwr:id:k` → 있으면 크게 보기, 없으면 만들기)
  - 만들기 `xsOpenWr` → prefill `{type:'wr', xs:true, supplier, 품목=제품명+품목, 수량·단가·VAT}` → 문서 생성기가 디확 연동 뒤 주 매입처 값(받는 곳·단가·인쇄·포장·배송)을 비우고 이 공급처 값만 채움

## ✉️ 메일 홍보 배너 (마케팅 탭 안 두 번째 화면, migration 074, 2026-10-27)
- 마케팅 탭 위 스위치 `📣 마케팅 캠페인 | ✉️ 메일 홍보 배너`(`mktSetView`, 캠페인 쪽 = `#mktCampToolbar`·`#mktCampSection`, 배너 = `#mailBannerRoot`)
- `mail_banners` {title, image_url, link_url, alt, width(600/480/400/300), sort, created_by} — 이미지는 `planning-images/mail-banners/`(가로 1200px 넘으면 줄여서 올림, GIF 그대로, `mbUploadImage`)
- 배너를 눌러 이번 메일에 넣기(순서 = 고른 순서, ↑↓로 변경) — 선택·간격·구분선은 브라우저 localStorage `mb_sel`·`mb_opt`(사람마다 따로)
- `mbHtml` = 메일용 표(table)+인라인 스타일 `<a href><img width></a>` → `📋 메일에 붙여넣기용 복사`(ClipboardItem text/html, Gmail·네이버웍스에 Ctrl+V) / `</> HTML 코드 복사`(Aside 스킬 md·서명용)
- 받는 사람 메일은 맥미니 서버(api.klpkorea.cloud) 주소로 그림을 불러옴 → 서버가 꺼져 있으면 배너 그림이 안 보임

## 💬 카카오톡 나에게 보내기 알림 (migration 075, 2026-10-28)
- 직원마다 자기 카카오 계정의 '나와의 채팅'으로 할 일 알림. 카카오 앱 `KLP 업무 대시보드`(앱 ID 1625793, 카카오 로그인 ON, talk_message 선택 동의 + 닉네임 필수, 리다이렉트 `https://klp-work-dashboard.vercel.app/kakao-callback.html`)
- 서버 = **맥미니 엣지 함수** `https://api.klpkorea.cloud/functions/v1/kakao` (Vercel 함수 12개 제한 + 키를 맥미니 밖으로 안 내보냄). 원본 `edge/kakao/index.ts` → 고친 뒤 `cp edge/kakao/index.ts ~/Desktop/hyunho-server/supabase/volumes/functions/kakao/index.ts` (재시작 불필요). `edge/`는 `.vercelignore`로 배포 제외
- 키: `app_config` kakao_rest_key·kakao_client_secret(현호님이 직접 입력)·kakao_state_secret·kakao_send_secret(자동 생성). 토큰: `kakao_links`(profile_id, user_name=표시 이름 — daily_tasks.assignee와 같음, access/refresh 토큰·만료, talk_ok, last_sent_at, last_error) — RLS 켜고 정책 없음 → 브라우저에서 못 읽음
- 함수 동작: start(로그인 주소, state=프로필 id HMAC) / connect(code→토큰, 동의 범위 확인, 연결 확인 메시지) / status / test / disconnect(unlink) / notify(`x-kakao-secret` 헤더, items [{name,text,url}] — 예약 발송용). 액세스 토큰 만료 1분 전이면 리프레시, 실패하면 last_error '다시 연결'. 텍스트 200자 제한, 링크는 대시보드 주소만
- 화면: 사이드바 `💬 카카오톡 알림 연결`(`kakaoOpen` 창: 연결하기·시험 메시지·연결 끊기), 메시지 전송 동의를 빼면 버튼이 빨간 '다시 연결 필요'. 카카오에서 돌아오면 `kakao-callback.html`이 code/state를 sessionStorage `klp_kakao_cb`에 두고 `/`로 → `kakaoInit`(showApp에서 호출)이 connect
- ⚠️ 엣지 함수 파일을 바꾼 뒤엔 `docker restart supabase-edge-functions` (워커가 옛 코드를 붙잡고 있음)
- **정기 알림 (migration 076·077)**: pg_cron `kakao-digest-am|noon|pm` = 평일 08:30·13:00·17:00 KST → `http://api-gw:8000/functions/v1/kakao` `{action:'digest', slot}` (맥미니 안 직접 호출, `x-kakao-secret`). 주말은 함수가 건너뜀. 시험: `{dry:true, force:true, only:'이름'}` = 보내지 않고 문구만
  - 내용 DB 함수 `kakao_digest(company, 이름, pay)`(service_role 전용): 오늘·밀린·내일 할 일(daily_tasks, 상담 할 일과 연결된 행은 뺌) / 🏢 국내 할 일(inquiry_todos, 완료는 연결된 daily_task 기준) / 📞 통화 할 일(최근 7일 calls.todos 중 담당 = 이름, 안 보낸·안 끝난 것) / 🌏 소싱 질문(sourcing_todos question, 담당 비면 김현호) / 📦 오늘·내일 납기(국내, manager 첫 단어 또는 assignees) / 💰 입금·계산서(납품 체크됐는데 잔금·계산서 미체크 — `PAY_NAMES` 이현주·김현호·대표님만, 회사 전체)
  - 문구 `buildDigest`: 아침 2통(① 오늘·밀린·납기 ② 국내·통화·소싱·입금계산서, 비면 생략, 다 비면 '할 일 없어요') / 13시 1통(완료 수 + 남은 개수 + 지금 할 것 1개) / 17시 1통(완료·남은 것·내일). 카카오 200자 제한 → `fit`이 항목 수·글자 길이를 줄여 맞춤, 밀린 같은 할 일은 'n일째'로 한 줄

## 제안서 시스템
- 사이드바 "제안서" 그룹: 상품 DB / 제안서 관리
- **상품 DB**: 제안서에 사용할 상품 등록·관리 (productsDB 배열, 추후 Supabase 전환)
  - 카테고리: 시계 / 생활용품 / 사무용품 / 상패,트로피 / 기타
  - 상품 정보: 단가(VAT 포함/별도), 인쇄(불가/레이저각인/실크인쇄/패드인쇄/기타) + 인쇄비, 포장(기본박스/선물포장/전용케이스/전용보관함/기타) + 포장비, 라벨부착(가능/불가), 상태(판매 중/품절/단종)
  - 이미지는 파일 업로드 → base64 data URL 저장 (추후 Supabase Storage)
- **제안서 관리**: 거래처별 제안서 목록·작성·편집·발송 이력 (proposals 배열, 추후 Supabase 전환)
  - 상태: 작성 중 / 발송 완료 / 계약 성사 / 미성사
  - 목록 뷰 ↔ 편집 뷰를 `tab-proposals` 안에서 전환 (목록 숨기고 편집 폼 표시)
- **제안서 흐름**: 상품 DB 등록 → 제안서 작성 시 DB에서 골라 담기(`openProductPicker`) → 수량 입력 → 저장 → 링크 공유 또는 PDF
- **미리보기** (`openProposalPreview`): 거래처가 보는 외부 공유용 카탈로그 화면 (`proposalPreviewOverlay` 전체화면 오버레이)
  - 프리미엄 다크 헤더(#0c0f1a) + 원형 장식 3개
  - 2열 제안 안내/담당자 정보 → 필터 칩(전체/인쇄 가능/선물포장/10만원 이하) + 갤러리·테이블 뷰 토글 → 3열 상품 카드 → 하단 CTA → 푸터
  - 상품 카드: 이미지(180px) + BEST/NEW 뱃지 + 가격(VAT 포함 표시) + 옵션 라벨(인쇄/인쇄비/포장/포장비/라벨)
- 주요 함수: `renderProductDB`, `openProductDBModal`, `saveProduct`, `showProductDetail`, `renderProposals`, `openProposalEditor`, `closeProposalEditor`, `renderProposalEditor`, `saveProposal`, `addProductToProposal`, `removeProductFromProposal`, `updateProposalItemQty`, `recalcProposalTotal`, `openProductPicker`, `generateShareLink`, `openProposalPreview`, `renderProposalPreview`, `setPreviewFilter`, `setPreviewView`
- 데이터: 현재 JS 배열 → Supabase `products`, `proposals`, `proposal_items` 테이블로 전환 예정

## 회의록 (업무 그룹)
- **목적**: 회의 기록 → 액션아이템 → **일일계획표 할 일 자동 생성 + 푸시 알림**
- 탭 `meetings`, 컨테이너 `#tab-meetings` 안에서 목록 뷰 ↔ 편집 뷰 전환 (제안서 패턴)
- **테이블**: `meetings` (attendees/agenda/decisions는 jsonb 배열), `meeting_actions` (meeting_id FK cascade)
  - `meeting_actions`에 **`done` 컬럼이 없다.** 완료 여부는 `daily_task_id`로 `daily_tasks.done`을 읽어 표시 (일일계획표가 단일 원본)
- **RLS**: 이 앱에서 유일하게 "authenticated 전체 허용"이 아닌 테이블.
  `current_profile_name()` / `current_profile_role()` (security definer) 기준으로
  비공개 회의는 작성자·참석자·관리자급(`관리자/부장/대표`)만 조회. `migrations/019_meetings.sql` 참조
- **전송**: `sendMeetingActionsToDaily(meetingId)` → 기존 `dbInsertTask()` 호출 (내부에서 `notifyNewTask`가 푸시 발송)
  → 반환된 id를 `meeting_actions.daily_task_id`에 저장. 전송된 행은 회의록에서 잠김
  - INSERT는 됐는데 `daily_task_id` 연결이 실패한 건은 `orphan`으로 세어 토스트로 경고 (재전송 시 중복되므로)
- **목록 렌더 분리**: `renderMeetings()`는 로드 후 `_renderMeetingList()`에 위임. "더 보기"·검색은 `_renderMeetingList()`만 호출해야 함
  (`renderMeetings()`를 부르면 `loadMeetings()`가 1페이지를 다시 받아 추가 로드분을 버림)
- 주요 함수: `renderMeetings`, `_renderMeetingList`, `openMeetingEditor`, `closeMeetingEditor`, `renderMeetingEditor`, `saveMeeting`, `deleteMeeting`, `loadMeetingActions`, `renderMeetingActions`, `saveMeetingActions`, `sendMeetingActionsToDaily`
- 2단계(`api/meeting-summarize.js`, AI 정리), 3단계(`api/meeting-transcribe.js`, 녹음 전사)는 미구현

## 상담 관리 (메뉴 "상담·견적" 안, 탭 id는 그대로 projects-temp) — migration 035
- **목적**: 문의 접수부터 수주/실패까지 상담 과정(고객 말·우리 답변·내부 메모)을 남김. 메뉴를 늘리지 않으려고 `tab-projects-temp` 상단 전환 `상담 관리 | 견적 목록`(`tpSetView`). **메뉴로 들어오면 항상 '한눈에'**(2026-12-09 현호님 요청, `tpInitView`) — 다른 화면에서 특정 상담·견적을 열 땐 sessionStorage `tp_next`('inq'|'quote')로 한 번만 바꿈
- **테이블**: `inquiries`(상담 건: client, status 신규/상담중/견적발송/수주/보류/실패, next_action+date, fail_reason 등), `inquiry_logs`(direction in/out/memo/system, channel, body, image base64), `projects_temp.inquiry_id`(견적 품목 → 상담 연결). 둘 다 회사 스코프 RLS + set_company_id 트리거
- **자동 흐름**: 우리 첫 답변 → 신규→상담중 / 견적 품목 추가(`inqOnQuoteAdded`) → 견적발송 / `transferGroupToDomestic` 이관(`inqOnTransferred`) → 수주. 상태 변경은 모두 system 로그로 남음
- **견적 연결**: 상담 상세의 '이 상담으로 견적 작성'(`inqStartQuote` → `_inqPendingLink`, 견적 목록 상단 배너) 또는 `🔗 기존 견적 연결`(2026-10-07: 지금 할 일·연결된 견적 카드 버튼 → `inqOpenQuoteLinkPicker` 고르기 창, 후보 `inqLinkCands` = 상담 미연결 견적 묶음(날짜+매출처), `clientNameKey`로 같은 거래처((주)·띄어쓰기 무시)가 위, 검색으로 다른 거래처 견적도 — 거래처가 다르면 확인 후 `inqLinkGroup(id, date, client)`). 예전 셀렉트는 이름이 글자까지 같아야 떠서 '더모아커머스'/'더모아 커머스' 같은 견적이 안 보였음. 묶음 안 품목 추가는 묶음의 inquiry_id를 따라감. 견적 목록 매출처 칸에 '상담 보기' 칩
- **견적 상세 편집 수량** (2026-10-19): 견적 목록 묶음 편집창(`openTempGroupEdit`) 품목 제목 옆 `tge_qty_${i}` 수량칸. 부대비용 합계(1개당)는 `tgeQty(i)`로 지금 입력된 수량을 읽어 다시 계산(`tgeQtyChanged`), 저장(`saveTempGroupEdit`) 때 `qty`도 DB에 같이 저장하고 매출액·매입액을 새 수량으로 재계산
- **견적 추가 비용 (migration 063)** (2026-10-19): `projects_temp.extra_fees` jsonb 배열 `[{kind: 배송|포장|라벨|인쇄|기타, name, apply: 1개당|일괄|박스, boxes, fee, vat, supFee, supVat}]` — 기본 인쇄·포장·라벨·택배 칸 외에 더 넣는 줄(배송 2가지 등). 편집창 인쇄·포장·라벨·택배 칸 제목 옆 '+ 추가'(+ 매출 칸 맨 아래 '+ 기타 비용 추가') → 매출 칸에 내용·적용·금액 줄, 매입 칸 같은 자리에 짝 줄(금액만, `data-x`로 연결) (`tgeAddExtra`/`tgeDelExtra`/`tgeReadExtras`/`tgeExtraRecalc`, 칸 id `tge|tgs_xf_${i}_${print|pack|label|ship|etc}`). 계산은 `tempExtraTotal`이 calcTemp*Revenue(WithVat) 4개에 합산, 견적서·목록 뱃지·상담 견적 내역(`inqFeeLines`/`inqQuoteBreakdown`)에 줄로 표시. 국내 등록 때는 국내에 칸이 없어 금액은 매출·매입 합계에, 내용은 memo에 남김
- **한눈에 보기 (2026-10-19)**: 상단 전환 `한눈에 | 상담 | 견적` (`tpSetView('board')`, `#tpBoardView`). `inqBoardRender` = 담당자 버튼(전체·이름별 진행 중 건수, localStorage `inqb_who`, 이름표 색 `inqbWhoColor` = 직원 목록 순서로 8색 w0~w7) + 숫자 칸 4개(진행 중·견적 합계 / 챙길 할 일 = `inqIsOverdue` / 연락 뜸함 = 신규~견적발송 단계에서 `INQB_STALE_DAYS`(7)일 넘게 연락 없음 / 이번 달 새 문의, 누르면 그 건만 보기 `_inqbFocus`) + 진행 상태 7칸(`INQB_COLS`) 카드(견적 금액 = 연결된 projects_temp `calcTempRevenueWithVat` 합) + 끝난 건(정산완료·보류·실패) 버튼. 카드 누르면 `_inqSel` 지정 후 상담 화면으로
- **고객 연락처 칸 (migration 036)**: `contact_name / contact_title / contact_phone / contact_email`. 예전 `client_contact`는 읽기 호환용(값은 contact_name으로 옮김). 연락처는 `inqNormPhone`으로 하이픈 정리
- **사진**: `inquiry_logs.images` jsonb 배열(업로드 시 `_shrinkDataUrl` 1200px 압축, 한 번에 최대 10장). Ctrl+V 붙여넣기·끌어놓기·파일 선택 모두 `inqBindImageInput`/`inqAddImageFiles`. 옛 `image` 한 칸도 표시는 함
- **부서 칸**: `contact_dept` (036 파일 끝에 추가, 직함과 분리)
- **자동 입력(규칙)**: 새 상담 '첫 문의 내용'에 붙여넣으면 0.25초 뒤 `inqParseContact` — 라벨('이름:' 등, 콜론/탭 필수) → 서명 줄('HR마케팅2팀 | 선임매니저') → 휴대폰 우선·팩스 제외 → 이름은 'OOO 드림' / 'NHR 김규리 선임입니다'(회사나 직함 있어야 인정) / 연락처 위 이름 한 줄 / '홍길동 과장' 순 → 회사는 `주식회사 OO` 또는 회사 메일 도메인(5자 이하, nhr.kr→NHR). 직함은 `INQ_TITLE_LIST` 긴 것부터(선임매니저가 선임+매니저로 쪼개지지 않게). 빈 칸·`data-auto` 칸만 채움
- **자동 입력(AI)**: 0.9초 멈추면 `inqAiExtract` → `/api/meeting-summarize?kind=inquiry` → `api/_inquiry-extract.js`(Hobby 플랜 함수 12개 제한 때문에 `_` 파일로 두고 회의록 함수가 넘겨줌. 로그인 토큰 검증, 도구 강제 JSON, 모델 `ANTHROPIC_INQUIRY_MODEL`→실패 시 `ANTHROPIC_MODEL`)가 거래처·담당자·부서·직함·연락처·이메일·**문의 한 줄 요약**을 채움. 실패하면 규칙 결과만 남음. 거래처는 `inqMatchClient`로 DB 표기에 맞춤
- **붙여넣기 정리**: `inqBindImageInput` paste에서 text/html을 `inqHtmlToText`로 변환(문단=한 줄, `<p>&nbsp;</p>`·`<div><br></div>`=빈 줄, 3줄 이상 빈 줄은 1줄) → `execCommand('insertText')`(Ctrl+Z 가능). 글만 있으면 `inqTidyPlain`. 메일 속 `<img>`는 `inqAddImageUrls`로 시도 — 웹메일 사진은 로그인 쿠키가 필요해 대부분 실패 → `inqImgNotice`로 '오른쪽 클릭→이미지 복사→Ctrl+V' 안내. 서버 이미지 프록시는 SSRF 위험·쿠키 문제로 만들지 않음
- **다음 할 일 여러 개 (migration 037)**: `inquiry_todos`(task, due_date, assignee, done, daily_task_id). 추가하면 `inqTodoCreateDaily`가 담당자 `daily_tasks`에 `[거래처] 할 일`(label '회사 업무', date=할 날짜 또는 오늘)로 등록. 글·날짜·담당자·완료 변경은 연결된 daily_task에도 반영, 삭제하면 같이 삭제. 완료 여부는 연결돼 있으면 `daily_tasks.done`이 원본(상세 열 때 읽음). 담당자 기본값 = 작성자(`inqMe`). `inquiries.next_action/next_action_date`는 목록용 요약('가장 급한 미완료 외 N건', `inqSyncNextSummary`)
- **거래 흐름 (migration 038)**: 상담 한 건에서 상담 → 견적 → 수주 → 디자인확인 → 작업요청 → 납품·정산까지. 견적 의뢰·국내 메뉴는 그대로(목록·장부용)
  - `projects_domestic.inquiry_id`: `transferGroupToDomestic`이 견적의 inquiryId를 넣음. `check_dates` jsonb: 체크한 시각 — BEFORE UPDATE 트리거 `projects_domestic_stamp_checks`가 어디서 체크하든 기록
  - AFTER 트리거 `projects_domestic_inquiry_sync` → 체크 시 상담 타임라인에 system 기록 + `inq_sync_stage()`로 상담 상태 자동: 국내 연결 있으면 수주 → 작지 발송 체크 시 제작중 → 전부 납품 시 납품완료 → 납품+잔금+계산서+송금 전부 시 정산완료 (보류·실패는 안 건드림). 그래서 앱은 상태를 직접 바꾸지 않고 `inqReloadInquiry`로 다시 읽음
  - 화면: `inqRenderStage`(10칸 막대 — 상담·견적·수주·디자인확인·작업요청 + `INQ_PAY_STAGES` 선금 입금·잔금 입금·계산서 발행·공급처 송금·납품(2026-10 '납품·정산' 한 칸을 쪼갬) + '지금 할 일' 버튼 — 견적 작성/국내로 넘기기/디자인확인서·작업요청서 만들기/체크), `inqRenderProjs`(국내 진행 칸, 7개 체크 칩 = `inqToggleProjCheck`, 국내 메뉴와 같은 규칙), 고객 정보는 한 줄 요약으로 접힘(`inqContactSummary`)
  - 문서 만들기·국내 상세는 전역 `projects` 배열을 쓰므로 `inqEnsureProject`로 없으면 넣고 호출
  - 상태 목록: 신규/상담중/가견적/견적발송/수주/제작중/납품완료/정산완료/마감(migration 064: 연결된 국내 프로젝트가 모두 체크 7개 전부 → `inq_sync_stage`가 마감. 한눈에 보기 맨 끝 칸 = 이번 달 마감분)/대기(고객 답 기다림, 진행 중으로 셈 · 2026-10-19, 고르는 칸·한눈에 보기 모두 뒤쪽)/보류/실패. '진행 중' 필터 = 정산완료·보류·실패 제외
- **연결된 견적 품목 명세**: `inqQuoteItemHtml`/`inqQuoteBreakdown` — 품목마다 판매·매입 나란히 표(제품 단가×수량, 인쇄·포장·라벨·택배 금액 또는 '단가에 포함', 공급가·부가세·합계, 마진=판매합계−매입합계). 합계는 `calcTempRevenueWithVat`/`calcTempSupRevenueWithVat`와 동일
- **가견적 (migration 039)**: 디자인 확정 전 예상가 범위. `inquiries.pre_estimate` jsonb `{items:[{item,qty,min,max}], vat, lead, note, sent_at, sent_count}` — 견적(projects_temp)과 분리해 매출·마진·국내 등록에 안 섞임. `inqRenderPre`(보기/편집), `inqPreText`(고객용 안내문), `inqPreAction`: copy(클립보드) / send(우리 답변으로 기록 + sent_at + 상태 신규·상담중→**가견적**) / quote(견적 입력칸에 품목·수량 채우고 단가는 비워 확정가 입력). 상태 순서: 신규/상담중/가견적/견적발송/…
- **상세 화면 2단 배치**: 위(`.inq-head`) = 거래처·상태·제목 한 줄 + 고객 정보 입력칸 2줄(`#inqFields.inq-hfields`: 담당자 줄·회사 줄, 항상 보이고 바로 수정) + 단계 막대 / 아래 `.inq-body2` = 왼쪽 `.inq-main`(대화 기록, 화면 높이 전체 + 입력칸) · 오른쪽 `.inq-side`(따로 스크롤: `#inqNow` 지금 할 일 → 다음 할 일 → 가견적 → 견적 → 국내 진행 카드). 카드 접기 상태는 localStorage `inq_card_{pre,pj}`·`inq_q_open`. 견적·가견적은 좁은 패널용 품목 카드(`.inq-qi`)로 표시(표 아님). 1100px 이하는 위아래로 쌓임
- **사용법 안내 (상담·견적만)**: 화면 오른쪽 위 `사용법` 버튼 → `tpStartTour()` 가이드 투어(`startTour(steps)` 범용 엔진: 대상 요소 강조 + 설명 말풍선, 이전/다음/Esc, 대상 없으면 가운데 안내). 처음 들어온 사람은 `tpInitView`→`tpMaybeAutoTour`로 한 번 자동(localStorage `tour_tp_v1`). 버튼 설명은 `TP_HELP`(선택자→문구)를 MutationObserver로 `data-help`에 붙이고 마우스 올리면 `.help-tip`. 버튼/흐름이 바뀌면 `tpTourSteps()`·`TP_HELP`도 같이 고칠 것
- **입력칸 DB화 (migration 041, 대표님 피드백)**: inquiries에 company_address/company_fax/company_website, items jsonb [{name,qty,tbd?}] (tbd=수량 미정 체크), due_date, budget, purpose, print_request, packaging_request, sample_needed('필요'/'불필요'), delivery_address. 새 상담 화면 = 붙여넣기 → 기본 → 담당자 → 회사 정보 → 요청 사항 + 오른쪽 **상담 체크리스트** `INQ_REQ_CHECK`(13개, 전화 선택 시 '전화 상담 순서'로 강조, 누르면 그 칸으로). AI(`_inquiry-extract.js`)·규칙(`inqParseExtra`: 팩스·홈페이지·주소)이 새 칸도 채움, 품목은 `inqApplyItems`. 제목이 비면 품목·수량으로 자동. 상세 화면 오른쪽 **요청 사항** 카드(`inqRenderReq`, 바로 수정·저장, 모르는 항목은 질문과 함께). 거래처 자동 추가 트리거가 주소·팩스도 넣음. 이 상담으로 견적 작성 시 첫 품목·수량 미리 채움
- **기록 수정**: 타임라인 연필 버튼 → `inqEditLog`(글·사진·고객/우리/메모·경로 수정, `inquiry_logs.edited_at` → '수정됨' 표시). 자동 기록(system)은 수정 불가
- ⚠️ `inquiry_logs`를 배열로 한 번에 insert할 때는 모든 행의 키를 같게 — `images`가 NOT NULL이라 한 행에서 빠지면 전체가 거부됨
- **목록 정렬**: 상태 칩 아래 `최근순 | 급한 일 먼저`(`_inqSort`, localStorage `inq_sort`, 기본 최근순). 최근순 = `last_contact_at` 내림차순, 급한 일 먼저 = 오늘·지난 '다음 할 일'(`inqIsOverdue`) 먼저 → 최근 연락 순. 버튼 옆 빨간 숫자 = 급한 상담 수
- **최근 활동 시각 (migration 056)**: `inquiry_logs`에 기록이 생기면(상태 변경·국내 등록·할 일·발송 같은 자동 기록 포함) 트리거 `inquiry_logs_touch_inquiry`가 `inquiries.last_contact_at`을 그 시각으로 당김(앞으로만, 미래 시각은 now로). 앱은 `inqAddLog`에서 목록 항목 시간도 바로 바꿔 다시 정렬. 예전엔 대화 기록 일부만 바꿔서 상태를 바꿔도 '5일 전'으로 남았음
- 주요 함수: `tpInitView`, `inqEnter`, `inqRenderList`, `inqRenderDetail`, `inqSubmit`, `inqPatch`, `inqAddLog`, `inqCreate`, `inqParseContact`, `inqAutofillNew`
- `.btn-ghost`는 전역 스타일(styles.css 끝). 예전엔 `#tab-meetings` 안에서만 정의돼 다른 화면에서 기본 버튼으로 깨졌음

## 프로젝트 (회사·개인·펀딩) — 2026-10-01 2단 화면 개편
- 칸반 카드 나열 → **왼쪽 목록 · 오른쪽 할 일 리스트** (매입매출 같은 흐름형). DB(planning_projects/planning_posts)는 그대로
- 왼쪽 `renderPlanningList`: 주간/월간/연간 묶음(펀딩은 한 목록)의 한 줄 행(`planningListRowHtml`: n/m 완료 · 마감 임박 ⚠ · D-n), 검색 `planningOnSearch`(목록만 다시 그림), 상태 칩 `planningListStatus`(진행 중/보류/완료/전체). 행을 다른 묶음으로 끌면 기간 변경(기존 `planningSectionDrop`)
- 오른쪽: 고른 프로젝트 없으면 `planningOverviewHtml`(전체 프로젝트의 마감 지난 일·오늘·7일 안·진행 중), 고르면 `renderPlanningDetail`(제목·상태·진행률) + `planningTaskListHtml`(지금 할 일 배너 → 빠른 추가 → 진행 중/할 일/완료(접힘) 묶음) + `planningSideHtml`(정보·다가오는 마감·담당자별 남은 일·최근 활동)
- 빠른 추가 `planningQuickAdd`: 제목 + 담당자(마지막 선택 localStorage `pl_add_who`) + 마감일, Enter(한글 조합 중 Enter 무시). 담당자 있으면 `syncPlanningCardToDaily`. '자세히'는 기존 카드 작성 창
- 체크 = 완료(`planningToggleDone`), ▶ 시작/⏸ = 진행 중↔할 일(`planningSetTaskStatusQuiet`). 행 클릭 = 기존 `openPlanningPostDetail`. 드래그 순서 변경은 기존 `planningCardDrop`/`planningPostDrop`
- `☰ 목록 | ▦ 보드` 전환(localStorage `pl_view`) — 보드는 예전 칸반 컬럼(`planningBoardHtml`)
- `renderPlanning`은 다시 그릴 때 입력 중이던 할 일 칸 값·포커스·목록 스크롤을 유지(실시간 갱신 대비). 프로젝트 열기/닫기는 이미 불러온 데이터로 그림(skipLoad)
- F2: 프로젝트를 열었으면 할 일 입력칸으로, 아니면 새 프로젝트 (모든 모드)
- **2026-10-06 상담·견적 화면 기준으로 맞춤**: 목록 폭 `clamp(300px,19vw,360px)`, 화면 높이 고정(`.pl-wrap` height calc(100vh-…)) + 목록·본문·정보 패널 각자 스크롤(`renderPlanning`이 `.pl-main`/`.pl-side` 스크롤 유지), 목록 위 = 제목 한 줄 + 검색·새 프로젝트 한 줄 + 상태 칩(상담 칩과 같은 크기), 목록 행 = 상담 목록과 같은 모양(위 작은 줄 상태·가족·D-day / 이름 16.5px / 진행률 / '다음 할 일' 상자 — 급하면 빨강), 오른쪽은 흰 패널 하나(머리 19px + 본문 | 정보 clamp(320px,30%,440px) 회색 배경)
- **할 일 / 자료·제안 분리 (migration 049)**: `planning_posts.kind` = task(진행 상태·마감·담당) / note(제안·조사·자료 — 상태 없음). 기존 글은 제안·조사·자료 중 담당자·마감 없는 것만 note로 옮김. 진행률·지금 할 일·요약·홈 '내 할 일'·보드는 task만(`planningTasksOf`)
  - 본문 탭 `✅ 할 일 | 📎 자료·제안`(`planningTab`, localStorage `pl_tab`). 자료 탭 = 사진 카드 바둑판(`planningNotesHtml`, 분류 칩, 검토 중 제안이 먼저), 올리기 `openNewPlanningNote(category)`(작성 창에서 마감·담당 숨김)
  - 제안 상태 `note_status` review(null)/adopted/hold. `planningAdoptProposal` → 할 일 생성(`ref_ids`=[제안 id], 담당자 있으면 일일계획표) + 제안 '채택'
  - `ref_ids`: 할 일에 연결된 자료. 상세 창 '관련 자료'(`planningLinksHtml`, `+ 자료 연결` = `planningOpenLinkPicker`/`planningSaveLinks`), 자료 상세엔 연결된 할 일. 잘못 분류된 글은 상세 창 `할 일로 옮기기`/`자료·제안으로 옮기기`(`planningConvertKind`)

## 폰 전용 간단 화면 (2026-10, app.js 끝 `mInit` 이하)
- 화면 폭 820px 이하면 `#mRoot`(index.html `#app` 맨 앞, z-index 260 — 모달 300·토스트 400·체크 입력창 10080보다 아래)가 전체 화면을 덮음. 아래 탭 4개: ☀️ 내 하루 · ✅ 계획표 · 📁 프로젝트 · 💼 매입매출 (마지막 탭 localStorage `m_tab`)
- `PC 화면` = localStorage `m_full=1` → 원래 대시보드, 오른쪽 아래 `📱 간단 화면`(`#mBackSimple`)으로 복귀. 상세 화면의 `PC 화면에서 열기`(`mOpenFull`)는 해당 메뉴·상담·프로젝트를 바로 엶
- **저장은 전부 기존 함수**: 내 하루 = `tbxLoad`/`tbxUpdate`/`tbxToggleBig3`/`tbxParse`, 계획표 = `dailyTasks`·`toggleTask`·`dbInsertTask`(사람 칩: 나·전체·임원·대표님·`getVisiblePeople`), 프로젝트 = `planningToggleDone`/`planningSetTaskStatusQuiet`/`planningCreateTask`(PC 빠른 추가와 공용)/`openPlanningPostDetail`, 매입매출 = 상담 `inqLoadTodos`/`inqLoadLogs`/`inqLoadDeal`/`inqTodoToggle`/`inqAddLog`/`inqPatch`/`inqToggleProjCheck`(열 때 `_inqSel`을 그 상담으로), 국내 = `domesticProjects`·`toggleProjectCheck`
- 상담 상세는 `대화 | 할 일 | 진행` 탭(`mInqTab`). 대화 = PC와 같은 말풍선(고객 왼쪽 흰색·우리 오른쪽 파랑·메모 가운데 노랑·자동 기록 작은 글, 날짜 구분), 입력창은 화면 아래 고정(`mInqComposerHtml`, mRender의 footer 자리), 열면 맨 아래(최신)로 스크롤(`mScrollBottom`)
- 갱신: `mInit`이 `renderDaily`·`renderProjects`·`renderPlanning`·`inqRenderList`를 감싸서 저장·실시간 갱신 때 `mRefreshSoon`. `mRender`는 입력 중 값·포커스·스크롤 유지. 상세 화면은 `history.pushState({mDepth})` → 폰 뒤로가기로 목록 복귀(`mOnPop`)
- 폰에서 안 하는 것(일부러): 새 상담·견적 작성, 새 프로젝트, 사진 올리기, 시간 배치 → PC 화면 안내
- 위젯: 안드로이드 앱 위젯은 `syncAndroidWidget`(오늘 할 일·요약). 아이폰 위젯은 아직 없음(Scriptable 방식 예정)

## 납기·배송 서류 간 자동 공유 (migration 053)
- 납기·배송(납기일·받는 분·연락처·주소)을 어느 서류에 적든 **비어 있는 칸만** 서로 채움(덮어쓰지 않음). DB 트리거라 앱 코드가 어디서 저장하든 동작
  - `confirmations_share_shipping`: 디자인확인서·작업요청서 저장 → `source_doc_number`로 연결된 국내 프로젝트 빈 칸 (`delivery_address`는 JSON ["받는 분","연락처","주소"] → `ship_parts()`로 풂, 구버전 'a / b / c' 호환)
  - `trg_zz_projects_domestic_fill_shipping`(BEFORE, set_company_id 다음에 돌게 이름 zz): 국내 프로젝트가 디확(`source_doc_number`)·상담(`inquiry_id`)과 연결될 때 그쪽 값으로 빈 칸. 상담은 due_date→납기, delivery_address→주소(이때 받는 분·연락처는 상담 담당자)
  - `projects_domestic_share_to_inquiry`: 국내 프로젝트 납기·주소 → 연결된 상담의 빈 희망 납기·배송지
- DC를 먼저 저장하고 나중에 프로젝트에 `source_doc_number`를 붙이는 순서(doc-generator saveToDb)라서 양쪽 트리거가 모두 필요
- 앱: `createDocFromProject`가 문서 만들기 전에 DB에서 납기·배송 최신값을 다시 읽음 (전역 `projects`가 낡았을 수 있어서)
- **상담 화면 디확·작지 버튼 = 보기**: 국내 진행 카드·지금 할 일의 `dc:`/`wr:`는 저장된 문서가 있으면 `viewSavedDoc`(숨은 iframe `#render-`로 그린 이미지 + 보내기·PDF·JPG·편집 버튼, 편집은 `doc-generator.html#edit-문서번호`), 없을 때만 `createDocFromProject`(만들기). 문서번호 찾기는 `inqSavedDocNumber`, iframe 로드는 `loadSavedDocOpts` 공용
- **국내 진행 카드 미리보기 2칸 (2026-10-06)**: 품목마다 `디자인확인서 | 작업요청서` 그림 칸(`inqDocTileHtml`, A4 비율, 없으면 점선 '＋ 만들기'). 누르면 `viewSavedDoc` 크게 보기. 그림은 `getSavedDoc(문서번호)`가 숨은 iframe 하나로 **차례대로**(`_docFrameChain`) 그려 `_savedDocCache`(원본 jpg + 작은 그림 + 보내기 opts, opts.makeCanvas는 원본 jpg에서 다시 만듦 → iframe 지워도 보내기 됨)에 기억 — 보기·보내기·미리보기 모두 이걸 씀(페이지 새로고침 전까지). WR 문서번호는 `_inqDocNum`에 기억. 채우기는 `inqFillDocTiles`(상담 바뀌면 중단)
- **작업요청서 납기일 → 출고 확인 할 일 (migration 054) — 유지(현호님: 이건 좋음, 2026-12-09)**. 그 밖의 자동 할 일은 Aside 루틴 'KLP 매일18시 메일·알리바바 진행사항 업데이트'(nZS3d9mIvuIq3Jku)가 만들던 것 → 2026-12-09 루틴 규칙으로 중지(할 일 만들기·고치기 금지, 기록·메모·보고만): `confirmations_wr_ship_todo` 트리거 — 작업요청서(status '작업요청서')에 납기일이 있으면, DC번호(문서번호 앞 두 마디)로 연결된 국내 프로젝트의 상담에 `inquiry_todos` "(공급처) 출고 확인하기"(due=납기일, 담당=상담 '우리 담당' → 없으면 WR 요청자 이름) + 그 사람 `daily_tasks`([거래처] …, label 회사 업무) + 상담 타임라인 자동 기록 + `next_action` 요약 갱신. 같은 WR은 `inquiry_todos.source_key='wr-ship:문서번호'`로 한 번만, 납기일 바꾸면 날짜가 따라감(완료 전만). 기존 WR은 소급 안 함

## 마진계산기 (편의성 그룹)
- **목적**: 원가 항목들과 판매가를 입력해 마진/마진율을 계산. 기존 엑셀 양식(이니셜D 시계 굿즈 기준)을 발전시킨 자유형 구조
- **데이터 모델**: `margin_simulations` 테이블 (margin_simulations.sql 참조). 자유형 카테고리/항목을 `categories` jsonb 컬럼에 저장
  - 항목 필드: `name`, `currency('USD'|'KRW')`, `amountUsd`, `amountKrw`, `quantityMul`(수량× 여부), `vat`(부가세 10% 자동 가산), `note`
- **핵심 로직** (recalcMargin):
  - 항목 비용 = (USD면 amountUsd × 환율, KRW면 amountKrw) × (수량× 토글) × (VAT면 ×1.1)
  - 총 판매액 = 판매가(VAT 포함가 환산) × 수량
  - 마진 = 총 판매액 − 총 원가, 마진율 = 마진 / 총 판매액 × 100
  - 권장 판매가 (목표 마진율 입력 시) = 총 원가 / (1 − 목표마진율/100) / 수량
- **양방향 환산**: 항목의 USD/KRW 두 입력 중 어디든 입력하면 반대편 자동 환산. 환율 변경 시 currency가 source-of-truth (전체 재렌더 없이 input value만 갱신해 포커스 유지)
- **시뮬레이션 저장/불러오기**: 상단 셀렉트로 불러오기, 우상단 "시뮬레이션 저장" 버튼, 요약 패널 하단에 삭제 버튼. `currentUser.name`을 author로 기록
- **엑셀 양식 시드**: `seedMarginTemplate()` — 본품/패키지/품질보증서/국내배송비/판매수수료/라이선스/특전/기타비용 8개 카테고리를 엑셀 기준으로 채움
- **주요 함수**: `initMarginCalcIfNeeded`, `defaultMarginState`, `seedMarginTemplate`, `addMarginCategory`, `removeMarginCategory`, `addMarginItem`, `removeMarginItem`, `updateMarginItem`, `recalcMargin`, `renderMarginCategories`, `renderMarginSummary`, `loadMarginSimulationsFromDb`, `saveMarginSimulation`, `onMarginSimSelectChange`, `deleteCurrentMarginSimulation`

## 거래처 자동화 (migration 040)
- **자동 추가**: 상담(inquiries.client)·견적 의뢰(projects_temp.client/supplier)·국내 프로젝트(projects_domestic.client/supplier)에 저장된 거래처가 국내/해외 거래처 DB에 없으면 트리거가 `clients`에 추가 (매출처 칸→'매출처', 매입처 칸→'매입처', 상담은 고객 담당자·연락처·이메일을 담당직원 칸에). 같은 회사 판단은 `client_name_key()` ((주)·주식회사·㈜·공백 제거). '개인'·'자체'·'(회사명 모름)' 등은 건너뜀. 앱은 저장 뒤 `clientAutoAddNotice`로 새로 생긴 거래처를 토스트로 알림
- **상담 → 거래처 DB 빈 칸 채우기 (migration 042)**: 상담의 회사 주소·팩스·홈페이지·담당자(이름·연락처·이메일)가 바뀌면 트리거 `fill_client_blanks_from_inquiry`가 같은 거래처(`client_name_key`)의 **비어 있는 칸만** 채움(사업자등록증으로 넣은 정식 값은 안 덮음). `clients.website`(홈페이지) 칸 추가 — 거래처 모달·상세에 표시. 새 상담에서 거래처를 고르면 `inqFillFromClientDb`가 거래처 DB 정보를 빈 칸에 불러옴
- **거래처 등급 (migration 043)**: `CLIENT_GRADES` S 중요 · A 우수 · B 일반 · C 관심 (이름은 여기 한 곳). clients.grade와 inquiries.grade가 트리거로 서로 동기화(상담에서 바꾸면 거래처 DB도, 거래처 DB에서 바꾸면 그 거래처 상담 전부). 표시는 `clientGradeBadge`, 선택은 `clientGradeOptions`. 거래처 표 인라인 선택·등록 창·일괄 수정·상세, 상담 목록 배지·상세 머리·새 상담(거래처 고르면 DB 등급 불러옴)
- **품목 칸 (migration 055)**: `clients.items`(주로 거래하는 품목, 쉼표 구분). 거래처 모달(회사명 아래)·상세·표(회사명 옆, 인라인 편집)·검색. 상담 품목(`inquiries.items`)이 있으면 거래처 품목 **빈 칸**에 자동(`inquiries_ensure_client`, `inquiry_items_text()`; 트리거가 items 변경에도 돎). 기존 상담 품목으로 한 번 채움
- 자동 추가 제외 이름에서 '테스트'를 뺌(2026-10 시연 때 '테스트' 회사가 거래처 DB에 안 생겨 혼란) — 남은 제외: 개인·자체·본사·기타·고객·개인고객·(모름/미정/없음/미상 포함)
- **사업자등록증 자동 입력**: 새 고객사/수정 모달 위 `bizregBoxHtml` — 사진·PDF(끌어놓기·Ctrl+V·파일 선택) 또는 복사한 글 → `/api/meeting-summarize?kind=bizreg` → `api/_bizreg-extract.js`(Claude 비전, PDF는 document 블록). 빈 칸/자동 입력 칸만 채움. AI 실패 시 글이면 `bizregParseText` 규칙으로. `bizregDupCheck`가 사업자번호·이름으로 기존 거래처 경고

## 디자인확인서 컨펌 · 작업요청서 발송 채널·날짜 / 선금·잔금 입금 날짜 (migration 044·045·046)
- 선금·잔금·계산서·납품·공급처 송금은 `CHECK_INFO`의 `noChannel: true` — 날짜만(advance_payment_date / final_payment_date / invoice_date / delivered_date / supplier_payment_date, migration 046·047·048). 단계 막대 날짜도 입력한 날짜 우선
- 공통 설정 `CHECK_INFO` (design → design_confirm_*, workOrder → work_order_*), 입력창 `askCheckInfo(key)`. 아래 044 설명은 design 기준이며 workOrder도 똑같이 동작
- `projects_domestic.design_confirm_channel`(카톡/이메일/문자/기타 직접 입력한 글) · `design_confirm_date`
- 디확 컨펌을 **켤 때** `askDesignConfirm()` 창(채널 버튼 + 기타 글칸 + 날짜, 취소 시 체크 안 함) — 국내 목록·상세(`toggleProjectCheck`), 상담 화면(`inqToggleProjCheck`). 편집 창은 체크 아래 `designConfirmFieldsHtml('editDc')` 칸. 끄면 채널·날짜 지움. '완료'로 자동 체크될 땐 기존 값 유지
- 상담 타임라인 자동 기록: "디자인확인서 컨펌 · 품목 (카톡 · 9/30)", 단계 막대 디자인확인 날짜는 컨펌 날짜 우선

## 보내기 — 견적서·디자인확인서·작업요청서 메일·카톡 '발송 직전까지' (2026-10, migration 050)
- 공용 모듈 `send-kit.js` (index.html·doc-generator.html 둘 다 로드, 단일 파일 원칙의 예외 — 두 페이지가 같이 써야 해서). `SendKit.configure({load, save})` + `SendKit.open({docType, title, vars, to, fileBase, makeCanvas, onSent})`
- 버튼: 상담·견적 견적서 창 `📤 보내기`(`sendTempQuote` — 받는 사람은 연결된 상담 담당자 이메일 → 거래처 DB staff_email/email, `{합계}`는 `renderTempQuoteDoc`가 `g._quoteGrand`에 기록, 상담 연결 시 '보냈어요' → 상담 기록(우리·채널)), doc-generator의 DC·WR·견적서 미리보기 `📤 보내기`(`sendDoc('dc'|'wr'|'quote')`, 거래처 DB에서 이메일)
- 양식: `send_templates`(doc_type quote/dc/wr × channel email/kakao, 회사 공용, 행 없으면 send-kit.js `DEFAULTS`). 창 아래 `✏️ 양식 수정`에서 `{거래처} {담당자} {품목} {수량} {합계} {납기} {문서번호} {작성자}` 칸으로 편집
- 메일: 네이버웍스 메일쓰기 주소 `https://mail.worksmobile.com/w/compose?orderType=new&to=&subject=&body=`가 칸을 채워줌(2026-10 실제 확인, 줄바꿈 OK) → `메일쓰기 열기 + PDF 내려받기`. **첨부만** 직접 끌어다 놓기. body는 **HTML도 받음**(굵게·링크·이미지). 단 body를 넣으면 네이버웍스 기본 서명이 사라져서 → 본문(`textToHtml`) 끝에 **회사 서명 HTML**(`SIG_DEFAULT`=네이버웍스 기본 서명을 옮김, `send_templates` doc_type 'sig'로 고칠 수 있음 — 양식 수정 → 서명 미리보기·HTML, migration 052)을 붙여 한 번에 채움. '회사 서명 붙이기' 체크(localStorage `sk_sig`). 붙여넣기 없음. 양식 끝은 `{작성자} 드림`만(회사 정보는 네이버웍스 서명), {작성자}=로그인한 사람 이름(직함 없이), 첫인사는 `{작성자직함}`('김현호 팀장', app.js `sendMyTitle`/doc-gen `getLoginManager`). 기본 양식(2026-10 현호님 문구): 제목 `[케이엘피코리아] {거래처} {품목} 디자인확인/견적 확인/작업/가견적 안내 요청의 件`, 본문 '안녕하세요, {거래처} {담당자}님 / 케이엘피코리아 {작성자직함}입니다.' → 내용 → '{작성자} 드림'. 디자인확인서는 `[디자인확인서 요약]` 수량·{단가}('140,000원 (VAT 포함)')·{합계}(DC `_est.grand`, VAT 포함)·{납기일}('10월 6일 택배 출고' — 납기+배송 방법) — doc-gen `sendDocOptions`가 채움. 견적서(`[견적서 요약]` + 유효기간 7일)·작업요청서(`[작업요청서 요약]`, 총합=`_wrEst.grand`)도 같은 모양. 상담·견적 견적서(`sendTempQuote`)는 {단가}=첫 품목(여러 개면 ' 외'), {납기일}=상담 희망 납기(택배비 있으면 '택배 출고')
- 디자인확인서·작업요청서는 화면 이동 없이: `sendSavedDocHere(문서번호)`가 숨은 iframe `doc-generator.html#render-문서번호`를 열고, doc-generator의 `window.klpDocReady`(→ `sendDocOptions`)가 돌려준 정보로 부모 화면에서 `SendKit.open` (문서 이미지는 iframe 안 html2canvas). `#send-문서번호`는 문서 생성기에서 직접 보내기용으로 남아 있음
- **상담 화면 `📤 보내기`** (머리줄 `#inqFSend`, 폰 상담 상세에도): 메뉴(`inqSendMenu`) — 연결된 견적서(→ `openTempQuote`+`sendTempQuote`), 💡 가견적 안내(`pre`, 첨부 없음, {내용}=`inqPreText`에서 제목·서명 뺀 부분, '보냈어요'= `inqPreMarkSent` → 상태 가견적), ✉️ 안내 메시지(`msg`, 글만, '보냈어요'=`inqSendLogged`), 디자인확인서·작업요청서(저장된 문서가 있으면 `inqSendSavedDoc` → `doc-generator.html#send-문서번호`로 그대로 열어 보내기 창 자동 — `createDocFromProject`는 덮어쓰기 확인이 떠서 보내기에 안 씀, 없으면 만들기). 첨부 없는 종류는 send-kit에서 파일 칸·이미지 복사가 빠짐(`makeCanvas` 없음). migration 051로 doc_type에 pre·msg 추가
- 카톡: PC = ①문서 이미지 복사(ClipboardItem png, Promise로 넘겨 버튼 권한 유지) ②문구 복사 → 채팅방 Ctrl+V / 폰 = `navigator.share({files, text})` 공유 시트(문구는 미리 클립보드에도). 문서 이미지는 창을 열 때 미리 만들어 둠(공유·복사는 클릭 직후에만 허용)

## ✍️ 디자인확인서 전자서명 (migration 090, 2026-12-09) — 모두싸인처럼
- 흐름: 상담 화면에서 디자인확인서 크게 보기(`viewSavedDoc`) → `✍️ 서명 요청`(`signRequestStart`) → 지금 보이는 문서 그림을 비공개 버킷 `sign-docs/<company_id>/<랜덤>/original.jpg`에 올리고 SHA-256 지문과 함께 `sign_requests` 한 줄 → 보내기 창(SendKit docType `sign`, `{서명링크}` 칸, 첨부 없음) → 고객이 `s.html#토큰`(로그인 없음, noindex·no-referrer)에서 보고 **직접 그리기 / 도장 사진(흰 바탕 자동 제거) / 이름 손글씨체** 중 하나로 서명하거나 **수정 요청**
- 도장 사진은 올린 뒤 **진하기·선명하게·바탕 지우기** 슬라이더와 색(원래 색·빨간 도장·검정)으로 직접 맞춤(`processStamp`, 원본 900px `stampBase`에서 매번 다시 계산). 기본값도 옅은 도장이 또렷하게 나오게 진하게
- 처리 = 맥미니 엣지 함수 `sign`(원본 `edge/sign/index.ts` → `supabase/volumes/functions/sign/`, 고치면 `docker restart supabase-edge-functions`): view(열람 횟수) / sign(원본 지문 다시 확인 → `signature.png` 저장 → status pending일 때만 signed) / change. 서명·수정 요청 시 요청한 직원에게 앱 푸시(`api/send-push`의 `x-summary-secret` 경로)
- DB 트리거: 서명 → 같은 `source_doc_number` 국내 프로젝트 `checks.design`=true · 채널 '전자서명' · 날짜 + 상담 타임라인 기록 / 수정 요청 → 타임라인에 고객 글. 디자인확인서를 고쳐 저장하면(`confirmations` 변경) 대기 중 요청은 void(고객 화면 '문서가 수정됨')
- 서명본 = 원본 + 서명 그림을 `sign-render.js`(`KlpSign.compose`)가 그때그때 합성 — '확인 서명' 칸 위치는 문서 생성기 `dcSignBoxRect`(`#dcSignBox`, 문서 대비 비율)가 보낸 `sign_box`. 아래 띠에 서명자·시각·확인코드. PDF 2쪽 = '전자서명 확인서'(`KlpSign.certificate`: 열람·서명 시각, 기기, 원본·서명 지문). 대시보드가 처음 그릴 때 `signed.jpg`도 버킷에 남김(덮어쓰기 불가)
- 상태 줄(`signRenderStatus`): 서명 대기(열람 n번) · 링크 복사·다시 보내기·요청 취소 / 수정 요청(고객 글) / 서명 완료('컨펌받은 디자인확인서 보기'). 요청은 30일 뒤 만료
- **원본은 덮어쓰지 않음 (2026-12-09 현호님 요청)**: 상담 국내 진행 카드 문서 칸이 3개 — 디자인확인서 | 작업요청서(해외면 해외 PO) | **컨펌받은 디자인확인서**(`sg`, `inqSignTileState`: 서명 전·서명 대기(열람 수)·수정 요청은 점선 칸 → 누르면 디자인확인서를 열어 서명 요청, 서명 완료면 합성 그림 → `signViewSigned` 창에서 JPG·PDF(확인서 포함) `signDownload`). 서명 상태는 상담을 열 때마다 새로 읽음(`_inqSignRow`), 작은 그림은 `_signThumb`
- **링크만 복사 · 원본 시안 (2026-12-09, migration 091)**: 보내기 창 위에 `서명 링크 | 🔗 링크만 복사` 상자(SendKit `link:{label,url}` 옵션 — 다른 문서에도 쓸 수 있음). 고객 화면은 디자인확인서 아래 **원본 시안**(위 `디자인확인서 | 원본 시안 n장` 바로가기, 누르면 크게). 문서 생성기가 디확 저장 때 사진을 원래 크기(긴 변 2400px, JPEG)로 `sign-docs/<회사>/dc-orig/<SHA-256>.jpg`에 따로 올리고 `images_data.orig {main, subs[]}`에 경로를 남김(`dcAttachOrig`, DB에서 불러온 사진은 예전 경로 재사용). 서명 요청 때 `signUploadDrafts`가 그 경로를 `sign_requests.draft_paths`로(없으면 = 예전 디확은 문서용 작은 사진(400~1000px)을 올림), 엣지 `view`가 `draft_urls`(1시간 주소)
- ⚠️ 서명 IP는 기록 안 됨: 맥 Docker Desktop이 바깥 주소를 내부 주소로 바꿔 넘겨서 엣지 함수가 사설 IP는 버림. 시각·기기·지문으로 기록

## 문서 생성기 (DC/WR) 연동
- **화면 틀 (2026-10-08)**: 대시보드와 같은 구조 — 왼쪽 고정 사이드바 230px(`.mode-bar`를 CSS로 세로 배치: 로고 · ← 대시보드로 · '문서 종류' · 4개 문서 버튼(아이콘+이름+작은 설명, 선택 = 문서 색 옅은 바탕 + 왼쪽 막대)) / 위 고정 제목줄(`.sub-bar` 안 `.dg-title` 문서 이름 + 새로 입력·히스토리 탭) / 입력칸은 왼쪽부터(최대 1100px). `body:not(.view-mode):not(.quote-only-mode)` + 821px 이상에서만 — 임베드(#view-)·단독 견적서·폰은 예전 모양
- **생성 흐름**: 프로젝트 진행사항 → 상세/편집 모달의 `📄 디자인확인서 만들기` / `📋 작업요청서 만들기` 버튼 → `doc-generator.html`로 이동하여 pre-fill
  - 프로젝트 데이터는 `localStorage.klp_doc_prefill`로 전달 (doc-generator가 로드 시 읽고 즉시 삭제)
  - DC는 매출 필드로, WR은 매입(`supplier_*`) 필드로 pre-fill
- **DB 분리**: doc-generator는 `confirmations` 테이블에만 쓰고, `projects_domestic`에는 쓰지 않음
- **자동 연결**: DC 저장 성공 시 `projects_domestic.source_doc_number`를 새 문서번호로 PATCH (프로젝트 상세에서 DC 이미지 미리보기 연동)
- **WR 전제 조건**: WR 만들기는 프로젝트에 `source_doc_number`(연결된 DC) + `supplier_unit_price`(매입 단가)가 있어야 동작
- **제작진행표 (2026-10-08, migration 058)**: 시계 제작 주문 **내부 문서**(작업요청서의 내부용, 외부 발송 없음). 문서 생성기 세 번째 모드 `🕐 제작진행표`(`switchMode('ps')`, 보라 #7C3AED). confirmations에 `status='제작진행표'`, 문서번호 `디확번호_P1·_P2…`(디확 없이 만들면 `PSYYMMDD-N`), 표 전용 값은 `confirmations.extra` jsonb `{order_date, order_phone, ship_note, place, dc, parts:[{name,qty,color,print,maker,note}]}`
  - 칸: 담당자·일자 / 발주처·발주일·발주처 담당자·연락처 / 제품명(품번)·총수량·단가 / 납품일+납품 방식·납품처 / 이미지(점선 칸) / 부품표(기본 10줄 `PS_PARTS_DEFAULT` 무브먼트~선물포장, 이름 수정·추가 최대 14줄) / 빨간 '대외비' 문구. A4 그리기 `buildPsDoc`(줄 높이 자동, 이미지 칸이 남는 높이 차지), JPG·PDF·🖨️ 인쇄(`psPrint`), 히스토리(`psLoadHistory`)
  - `📋 디자인확인서에서 불러오기` = 기존 연동 창 재사용(`window._linkFor='ps'` → `selectLinkedDC`가 `psApplyDcById`로 넘김) → 발주처·담당자·제품·수량·단가·납기·배송(납품 방식)·주소·이미지 + 거래처 DB 담당자 휴대폰(`staff_mobile`)
  - **부품별 사진 (2026-10-08)**: 메인·추가 이미지 대신 `PS_IMG_SLOTS` 8칸(요약·케이스·문자판·뒷백·바늘·밴드·보증서·패키지박스), 칸마다 1장 — 클릭·끌어놓기·마우스 올린 칸에 Ctrl+V(`psImgTarget`). 저장은 images_data `{main:요약, subs:[], ps:{키:base64}}`(요약 1000px·나머지 640px), 읽기 `psParseImgData`(옛 문서는 main→요약). 문서에선 점선 영역을 **A4 높이에서 남는 만큼** 계산해 4열×3행 격자(요약 2×2, 패키지박스 가로 2칸 → 12칸 꽉 참), 빈 칸은 이름표만
  - **문서 디자인 (2026-10-08 개편)**: 처음엔 종이 양식(굵은 격자표) 그대로였으나 현호님 요청으로 **디확·작지와 같은 결**로 — 머리 `PRODUCTION SHEET · INTERNAL` + 제목 + 오른쪽 로고·NO.·일자, 보라 그라데이션 줄, 베이지 카드(발주처·담당자·연락처·우리 담당, 자사 제작이면 보라), 작업요청서식 2단 표(제품명·수량·단가·발주일 | 납품일·납품 방식·납품처·연결 문서), 연회색 사진 영역, 둥근 부품표(줄무늬), 보라 테두리 대외비 박스, 어두운 푸터(로고·주소). 칸 높이는 전부 고정값이라 `buildPsDoc`에서 사진 영역 높이를 계산(숨은 상태에서 그려도 됨)
  - **자사 제작**: 발주처 제목 옆 `🏠 자사 제작 (본사)`(`psUseHq`, `PS_HQ` = 케이엘피코리아 (본사)·02-2103-5757·구로 본사 주소, 담당=로그인한 사람) → 납품 방식 '본사 보관·사용' + 납품처 본사 주소. **납품 방식** 칩 `PS_SHIP_OPTS`(일괄 출고 기본·택배 출고·분할 출고·직접 납품·본사 보관·사용, 직접 입력도 됨, `psSetShip`/`psMarkShip`). 문서 '납품일' 칸 = 날짜 + 납품 방식
  - 저장 `psSaveAndPreview`(같은 번호면 수정, 충돌 시 다음 번호). `loadRecord`가 제작진행표면 `psFill`. 디확·작지 히스토리·연동 창·`#render-`에서는 제작진행표를 따로 처리(디확으로 섞이지 않게)
  - 대시보드: 상담 국내 진행 카드 `🕐 제작진행표` 버튼(`inqDealAction` 'ps') — 있으면 `viewSavedDoc` 크게 보기(보내기 버튼 대신 '내부 문서' 표시), 없으면 `doc-generator.html#ps-new-디확번호`로 이동해 디확 내용 불러옴. `inqSavedDocNumber(row,'ps')`

## 코드 스타일
- **내려받는 파일 이름의 날짜는 YYMMDD**(예: 261116, 현호님 결정 2026-11-16) — `20261116`처럼 연도 4자리 쓰지 않기. doc-generator는 `getYYMMDD`
- 에러 발생 시 디버깅용 상세 메시지 유지 (console.error + 화면 표시)
- 새 기능 추가 시 기존 패턴 따름 (renderXxx, openModal, openEditXxx 등)
- CDN으로 외부 라이브러리 로드 (Supabase, SheetJS)
- 함수명: camelCase, 한국어 주석

## XSS 봉합 (2026-05-19 Phase 2 완료)
- **escape 헬퍼**: 사용자 입력을 `innerHTML`에 출력할 때는 반드시 escape
  - `app.js`: `escHtml(s)` (line 13370) — `&<>"` 4글자
  - `doc-generator.html`: `esc(s)` (line 400) — 동일 패턴
  - `proposal-view.html`: `escHtml(s)` (line 82) — 동일 패턴
- **escape + `\n→<br>`**: escape 먼저, 그 다음 newline 치환 (`escHtml(text).replace(/\n/g,'<br>')`). 순서 반대면 `<br>`까지 escape됨
- **URL 검증** (`app.js:isSafeUrl`): http/https/mailto/tel 또는 상대 경로만 허용. URL 입력 받는 새 기능 추가 시 저장+렌더 양쪽에서 호출
- **inline onclick 지양**: 사용자 입력 문자열을 인자로 받는 inline `onclick="fn('${userInput}')"` 패턴은 escape fragile (backslash 우회). data-* + 위임 리스너로 전환 (`app.js:_urlShortcutClickHandler` 참조)

- **문서 미리보기 빈 종이 (2026-12-01 수정)**: 상담 화면 '국내 진행' 디자인확인서·작업요청서 썸네일은 `getSavedDoc` → 숨은 iframe `doc-generator.html#render-문서번호`에서 html2canvas. 예전엔 `showDcTab/showWrTab('preview')`가 필수 칸(납기·단가·수령인 등) 검사에 걸리면 미리보기를 안 만들어 빈 종이가 찍혔음 → 숨은 그리기(#render-)와 자동 다운로드(#dl-)는 `window._klpForcePreview`로 검사를 건너뛰고 저장된 그대로 그림.
