# Prompt Market - TODO

> PRD.md 기반 | 개발 전략: 프론트엔드 우선 → Supabase 전환 → 부가기능

## 개발 전략

```
Phase A: 프론트엔드 (localStorage + 목업 데이터)
    ↓ 모든 화면/인터랙션 완성
Phase B: Supabase 전환 (Repository 구현체 교체)
    ↓ 실 데이터/인증/스토리지 연동
Phase C: 부가 기능 및 최적화 (결제/실시간/배포)
```

**핵심 아키텍처:** Repository 패턴으로 데이터 접근 추상화 → Phase B에서 구현체만 교체

## 진행 현황

| Phase              | 태스크   | 완료   | 진행률  |
| ------------------ | -------- | ------ | ------- |
| A. 프론트엔드      | 21개     | 21     | 100%    |
| B. Supabase 전환   | 6개      | 6      | 100%    |
| C. 부가기능/최적화 | 5개      | 0      | 0%      |
| **합계**           | **32개** | **27** | **84%** |

---

## Phase A: 프론트엔드 개발 (localStorage + 목업 데이터)

> Supabase 없이 모든 화면과 인터랙션을 먼저 완성한다.

### A-1. 프로젝트 기반

#### #21. Next.js 14+ 프로젝트 초기 셋업

- **우선순위:** High | **의존성:** 없음
- **상세:**
  - [x] Next.js 14+ App Router + TypeScript 프로젝트 생성
  - [x] Tailwind CSS + shadcn/ui 설치
  - [x] 디렉토리 구조 설정 (`app/`, `components/`, `lib/`, `types/`, `data/`, `hooks/`)
  - [x] ESLint, Prettier 설정
  - [x] tsconfig.json 경로 별칭 설정
- **검증:** 프로젝트 빌드 성공, 개발 서버 정상 실행

#### #22. TypeScript 타입 및 인터페이스 정의

- **우선순위:** High | **의존성:** #21
- **상세:**
  - [x] `Prompt` 타입 (id, title, description, price, prompt_text, image_urls, tags, rating, review_count, download_count, view_count, file_url, is_published, category, author)
  - [x] `Cart` 타입 (user_id, prompt_id)
  - [x] `Purchase` 타입 (id, user_id, prompt_id, payment_order_id, created_at)
  - [x] `Profile` 타입 (id, email, nickname, avatar_url, is_admin)
  - [x] `SellerWaitlist` 타입 (name, email, portfolio_url, categories, introduction)
- **검증:** TypeScript 컴파일러 타입 인식 정상

#### #23. 데이터 Repository 인터페이스 설계

- **우선순위:** High | **의존성:** #22
- **상세:**
  - [x] `IPromptRepository` (getAll, getById, create, update, delete, search)
  - [x] `ICartRepository` (getByUserId, add, remove, clear)
  - [x] `IPurchaseRepository` (getByUserId, create, getById)
  - [x] `IProfileRepository` (getById, update, create)
  - [x] `ISellerWaitlistRepository` (create, getAll)
  - [x] 각 메서드 `Promise<T>` 반환 타입, 에러 처리 패턴 적용
- **검증:** 인터페이스 정의 완료, 메서드 시그니처 일관성

#### #24. 목업 데이터 시드 파일 생성

- **우선순위:** Medium | **의존성:** #22
- **상세:**
  - [x] `data/mockData.ts`에 프롬프트 10~15개 생성
  - [x] 카테고리 (AI Art, Writing, Marketing, Development, Business) 균등 분배
  - [x] 다양한 가격대 (무료~50,000원), 평점 (3.5~5.0)
  - [x] 태그, 이미지 URL (Unsplash), 작성자 정보 포함
  - [x] 한국어 제목/설명 + 영어 프롬프트 텍스트
- **검증:** 목업 데이터가 정의된 타입과 일치

#### #25. LocalStorage 기반 Repository 구현

- **우선순위:** High | **의존성:** #23, #24
- **상세:**
  - [x] `LocalStoragePromptRepository` 구현
  - [x] `LocalStorageCartRepository` 구현
  - [x] `LocalStoragePurchaseRepository` 구현
  - [x] `LocalStorageProfileRepository` 구현
  - [x] `LocalStorageSellerWaitlistRepository` 구현
  - [x] 데이터 직렬화/역직렬화, 초기 시드 데이터 자동 로딩
  - [x] `typeof window` 체크 (SSR 호환)
- **검증:** 각 Repository CRUD 메서드 정상 동작

#### #26. Context/Provider 패턴으로 Repository 주입

- **우선순위:** High | **의존성:** #25
- **상세:**
  - [x] `RepositoryContext` 생성
  - [x] `RepositoryProvider`에서 LocalStorage 구현체 주입
  - [x] `useRepository` 커스텀 훅으로 Repository 접근
  - [x] `app/layout.tsx`에서 Provider 래핑
- **검증:** 하위 컴포넌트에서 useRepository로 Repository 접근 가능

#### #27. Mock 인증 상태 관리 시스템

- **우선순위:** Medium | **의존성:** #22
- **상세:**
  - [x] `AuthContext` 생성 (로그인/로그아웃 토글)
  - [x] localStorage에 currentUser, isLoggedIn, isAdmin 상태 저장
  - [x] 기본 사용자 프로필 목업 (일반 사용자, 관리자)
  - [x] `useAuth` 훅으로 인증 상태 접근
  - [x] 로그인 상태에 따른 UI 변경 로직
- **검증:** 로그인/로그아웃 토글 동작, 관리자/일반 사용자 권한 구분

---

### A-2. 공통 UI 및 페이지

#### #28. 글로벌 레이아웃 및 헤더 컴포넌트

- **우선순위:** High | **의존성:** #26, #27
- **상세:**
  - [x] 글로벌 레이아웃 (Header + Footer + Main)
  - [x] 헤더: 로고(`/`), 검색 입력, 사용자 드롭다운, 장바구니 아이콘+배지
  - [x] 모바일 반응형 햄버거 메뉴
  - [x] 푸터: 이용약관/개인정보처리방침 링크
  - [x] 표준 라우팅 준수 (Next.js Link)
- **검증:** 네비게이션 링크 동작, 반응형 정상

#### #29. 홈/랜딩 페이지 (`/`)

- **우선순위:** Medium | **의존성:** #28
- **상세:**
  - [x] 히어로 섹션 (서비스 가치 제안)
  - [x] 인기 프롬프트 그리드 (rating 기준 상위 8개)
  - [x] CTA 버튼 → `/prompts`
  - [x] 반응형 디자인 + SEO 메타 태그
- **검증:** 인기 프롬프트 8개 표시, CTA 네비게이션

#### #30. PromptCard 재사용 컴포넌트

- **우선순위:** High | **의존성:** #27
- **상세:**
  - [x] 대표 이미지, 제목, 가격, 카테고리 배지
  - [x] 평점/리뷰 수, 작성자 정보
  - [x] '장바구니 담기' 버튼 (로그인 상태 체크)
  - [x] 즐겨찾기 토글 (UI만)
  - [x] 호버 이펙트 + 반응형
  - [x] 카드 클릭 → 상세 페이지 이동
- **검증:** 다양한 데이터로 렌더링, 버튼 동작, 반응형

---

### A-3. 핵심 페이지

#### #31. 프롬프트 목록 페이지 (`/prompts`)

- **우선순위:** High | **의존성:** #30
- **상세:**
  - [x] 검색 (제목/설명 텍스트 필터)
  - [x] 카테고리 필터 드롭다운
  - [x] 정렬 옵션 (인기/최신/가격순/평점순)
  - [x] 클라이언트 사이드 페이지네이션 (12개/페이지)
  - [x] URL 쿼리 파라미터 상태 관리 (`useSearchParams`)
  - [x] 로딩 스켈레톤, 빈 결과 상태
  - [x] 반응형 그리드 레이아웃
- **검증:** 검색/필터/정렬 동작, URL 상태 유지, 페이지네이션

#### #32. 프롬프트 상세 페이지 (`/prompt/[id]`)

- **우선순위:** High | **의존성:** #30, #27
- **상세:**
  - [x] 동적 라우트에서 목업 데이터 조회
  - [x] 구매 여부 (localStorage purchases) → `prompt_text` 노출/마스킹
  - [x] 미구매: 마스킹 + '장바구니 담기' / '바로 구매하기'
  - [x] 구매 완료: 본문 + '복사' 버튼 + 파일 다운로드
  - [x] 이미지 갤러리, 태그, 평점, 조회/다운로드 카운트
  - [x] 404 에러 처리
- **검증:** 구매 상태별 UI, 복사/다운로드 동작, 잘못된 ID 처리

#### #33. 장바구니 기능 (`/cart`)

- **우선순위:** High | **의존성:** #26, #27
- **상세:**
  - [x] `useCart` 훅 (localStorage 기반 상태 관리)
  - [x] 장바구니 추가 (중복 방지), 삭제, 전체 삭제
  - [x] 장바구니 페이지: 상품 목록 + 총 N개 + 총 금액
  - [x] '결제하기' 버튼 (Phase A: mock 결제 → 즉시 구매 처리)
  - [x] 헤더 배지 카운트 연동
  - [x] 빈 장바구니 상태
- **검증:** 중복 방지, 합계 정확, mock 결제 동작, 배지 갱신

#### #34. 구매 내역 페이지 (`/purchase-history`)

- **우선순위:** Medium | **의존성:** #27, #33
- **상세:**
  - [x] localStorage purchases 기반 구매 목록
  - [x] 제목/카테고리/가격/구매일 표시
  - [x] 상세 이동, 본문 열람, 파일 다운로드 버튼
  - [x] 최신순 정렬, 페이지네이션
  - [x] 빈 구매 내역 상태
- **검증:** 구매 내역 정확 표시, 버튼 동작, 빈 상태 UI

---

### A-4. 부가 페이지

#### #35. 사용자 프로필 페이지 (`/profile`)

- **우선순위:** Medium | **의존성:** #27
- **상세:**
  - [x] 이메일 (읽기 전용), 닉네임 수정, 아바타 업로드 (목업 미리보기)
  - [x] 폼 유효성 검사 (닉네임 길이, 특수문자)
  - [x] 저장 로딩 상태 + 성공/실패 토스트
  - [x] 판매자 관련 탭 제거 (구매자 중심)
- **검증:** 프로필 수정 저장, 유효성 검사, 저장 반영

#### #36. 관리자 패널 (`/admin/prompts`)

- **우선순위:** Medium | **의존성:** #27, #26
- **상세:**
  - [x] isAdmin 체크 → 비관리자 리다이렉트
  - [x] 프롬프트 CRUD (localStorage 기반)
  - [x] 이미지 업로드 폼 (URL 입력)
  - [x] 판매/조회 통계 요약 (목업 집계)
  - [x] 프롬프트 목록 테이블 + 모달 생성/수정 폼
  - [x] 심사 워크플로우 제거
- **검증:** 권한 체크, CRUD 동작, 통계 정확

#### #37. 판매자 웨이팅 리스트 (`/seller/waitlist`)

- **우선순위:** Low | **의존성:** #26
- **상세:**
  - [x] 폼: 이름, 이메일, 포트폴리오 URL, 관심 카테고리(다중), 자기소개
  - [x] localStorage 저장 + 폼 유효성 검사
  - [x] 제출 성공/에러 상태, 중복 제출 방지
- **검증:** 데이터 저장, 유효성 검사, 중복 방지

#### #38. 정책 페이지 (`/terms`, `/privacy`)

- **우선순위:** Low | **의존성:** #28
- **상세:**
  - [x] `/terms` 이용약관 (디지털 상품 청약철회 예외)
  - [x] `/privacy` 개인정보처리방침
  - [x] 반응형 타이포그래피, 목차 네비게이션
- **검증:** 페이지 렌더링, 모바일/데스크톱 가독성

#### #39. 검색 기능 구현

- **우선순위:** Medium | **의존성:** #28, #31
- **상세:**
  - [x] 헤더 검색 → `/prompts` 쿼리 파라미터 연동
  - [x] 목업 데이터 텍스트 필터 (제목/설명, 대소문자 무시)
  - [x] 검색어 하이라이팅
  - [x] 빈 결과 메시지
- **검증:** 헤더 검색 연동, 결과 정확성, 하이라이팅

---

### A-5. 추가 사항

#### #51. 다크/라이트 테마 전환 기능 구현

- **우선순위:** Medium | **의존성:** #28
- **상세:**
  - [x] `next-themes` ThemeProvider를 `providers.tsx`에 통합 (`attribute="class"`, `defaultTheme="dark"`, `enableSystem`)
  - [x] `layout.tsx`에서 하드코딩된 `className="dark"` 제거, `suppressHydrationWarning` 추가
  - [x] `ModeToggle` 컴포넌트 생성 (Lucide `Sun`/`Moon` 아이콘 + DropdownMenu)
  - [x] 헤더에 테마 전환 버튼 배치 (데스크톱/모바일 모두)
  - [x] 전체 페이지/컴포넌트의 하드코딩된 색상 클래스를 CSS 변수 기반(`bg-background`, `text-foreground`, `bg-card`, `text-muted-foreground` 등)으로 전환
  - [x] `globals.css`의 `:root`(라이트) / `.dark`(다크) CSS 변수 활용
- **검증:** 라이트/다크/시스템 테마 전환 정상 동작, 모든 페이지에서 가독성 확인

#### #52. i18n 다국어 (next-intl, 한국어/영어)

- **우선순위:** High | **의존성:** #39
- **상세:**
  - [x] `next-intl` + `createNextIntlPlugin(./i18n/request.ts)` (`next.config.mjs`)
  - [x] `i18n/routing.ts`: `locales` [ko, en], `defaultLocale` ko, `localePrefix` as-needed
  - [x] `middleware.ts`: `next-intl/middleware` + `matcher` (Next.js App Router i18n 가이드 및 next-intl 문서 패턴)
  - [x] `app/[locale]/layout.tsx`: `setRequestLocale`, `NextIntlClientProvider`, `<html lang={locale}>`
  - [x] `i18n/navigation.ts`: `Link`, `useRouter` (로케일 경로 인지)
  - [x] `messages/ko.json` / `messages/en.json` UI 문자열, 헤더 `LocaleSwitcher`
  - [x] 기존 라우트를 `app/[locale]/...` 하위로 이동 (PRD 표준 경로 `/prompts` 등 유지, 영어는 `/en/...`)
- **검증:** `pnpm build` 성공, `/`·`/en` 기준 주요 페이지·언어 전환

---

### 에러 해결

- **상세:**
  - [x] 로그인 이후 프로필 아이콘을 눌렀을 때 아무 메뉴가 나오질 않음
  - [x] 프롬프트 목록 카드에 하트를 누르고 새로고침 했을 때 하트가 사라짐 -> 데이터가 저장이 안됨
  - [x] 검색어 하이라이팅
  - [x] 빈 결과 메시지
- **검증:** 헤더 검색 연동, 결과 정확성, 하이라이팅

## Phase B: Supabase 전환 (localStorage → Supabase)

> Phase A 완료 후, Repository 구현체 교체로 실 DB 연동. 프론트엔드 코드 변경 최소화.

#### #40. Supabase 프로젝트 연동 및 환경 설정

- **우선순위:** High | **의존성:** #52 (Phase A 전체 완료)
- **상세:**
  - [x] `@supabase/supabase-js`, `@supabase/ssr` 설치
  - [x] `.env.local` 환경 변수 설정
  - [x] `lib/supabase/client.ts` (브라우저), `lib/supabase/server.ts` (서버) 생성
  - [x] 환경 변수 유효성 검사 로직
- **검증:** Supabase 클라이언트 초기화 정상, 연결 확인

#### #41. 데이터베이스 스키마 생성 및 마이그레이션

- **우선순위:** High | **의존성:** #40
- **상세:**
  - [x] `profiles` 테이블 (uuid PK → auth.users)
  - [x] `prompts` 테이블 (전체 필드)
  - [x] `carts` 테이블 (unique(user_id, prompt_id))
  - [x] `purchases` 테이블 (payment_order_id unique)
  - [x] `seller_waitlist` 테이블
  - [x] 인덱스, FK 제약 조건
  - [x] 목업 데이터 → 시드 데이터 SQL 마이그레이션
- **검증:** 테이블 생성, FK 동작, 시드 데이터 삽입

#### #42. RLS (Row Level Security) 정책 구성

- **우선순위:** High | **의존성:** #41
- **상세:**
  - [x] `profiles`: 본인만 읽기/수정
  - [x] `carts`: 본인 소유만 CRUD
  - [x] `purchases`: 본인 조회, 운영자 전체 조회
  - [x] `prompts`: 공개 읽기, 운영자만 쓰기
  - [x] `seller_waitlist`: 운영자만 조회
  - [x] `is_admin()` 함수 생성
- **검증:** 비인가 접근 차단, 관리자 권한 정상

#### #43. Supabase Auth 인증 시스템 전환

- **우선순위:** High | **의존성:** #42
- **상세:**
  - [x] Mock Auth → Supabase Auth 교체
  - [x] 회원가입/로그인 폼 Supabase 연동
  - [x] 로그아웃, Protected Route 래퍼
  - [x] `profiles` 자동 생성 트리거
  - [x] `useAuth` 훅 Supabase 기반 수정
- **검증:** 회원가입/로그인/로그아웃, Protected Route, 프로필 자동 생성

#### #44. Supabase Repository 구현체 개발 (핵심 전환)

- **우선순위:** High | **의존성:** #43
- **상세:**
  - [x] `SupabasePromptRepository` 구현
  - [x] `SupabaseCartRepository` 구현
  - [x] `SupabasePurchaseRepository` 구현
  - [x] `SupabaseProfileRepository` 구현
  - [x] `SupabaseSellerWaitlistRepository` 구현
  - [x] **RepositoryProvider에서 구현체 교체 (한 줄 변경)**
  - [x] 기존 프론트엔드 코드 변경 없이 데이터 소스 교체 검증
- **검증:** 구현체 교체 후 모든 페이지 정상 동작

#### #45. Supabase Storage 연동

- **우선순위:** Medium | **의존성:** #44
- **상세:**
  - [x] Storage 버킷 생성 (`prompt-images`, `avatars`, `prompt-files`)
  - [x] 업로드/다운로드 유틸리티 함수
  - [x] 파일 다운로드용 서명 URL 생성 API (`/api/download/[id]`)
  - [x] 목업 URL → Storage URL 전환
- **검증:** 파일 업로드/다운로드, 서명 URL 생성, 권한 정책

---

## Phase C: 부가 기능 및 최적화

> Phase A+B 완료 후, 실 결제 연동/실시간 기능/성능 개선/배포 자동화 진행.

#### #46. 토스페이먼츠 결제 연동

- **우선순위:** High | **의존성:** #44
- **상세:**
  - [ ] `@tosspayments/payment-sdk` 설치
  - [ ] `/api/payments/` 결제 API 라우트
  - [ ] 서버 사이드 금액 계산 (클라이언트 금액 불신)
  - [ ] 토스페이먼츠 위젯 초기화
  - [ ] 결제 성공/실패 콜백 처리
  - [ ] Webhook 엔드포인트 (서명 검증)
  - [ ] Mock 결제 → 실 결제 전환
- **검증:** 결제 플로우 완료, Webhook 검증, 실패 처리

#### #47. 실시간 기능

- **우선순위:** Medium | **의존성:** #44
- **상세:**
  - [ ] Supabase 실시간 구독 (장바구니 카운트)
  - [ ] Optimistic UI 업데이트
  - [ ] 탭 간 상태 동기화
- **검증:** 탭 간 실시간 배지 갱신

#### #48. 성능 최적화

- **우선순위:** Medium | **의존성:** #45
- **상세:**
  - [ ] Next.js Image 최적화
  - [ ] 로딩 스켈레톤 전체 적용
  - [ ] DB 쿼리 인덱스 최적화
  - [ ] 번들 사이즈 분석 및 최적화
  - [ ] SSR/SSG 전략 적용
- **검증:** 성능 지표 측정 및 개선

#### #49. 에러 핸들링 및 UX 개선

- **우선순위:** Medium | **의존성:** #45
- **상세:**
  - [ ] Error Boundary 전역 적용
  - [ ] 404/500 에러 페이지
  - [ ] 로딩/에러 상태 디자인 통일
  - [ ] 토스트 알림 시스템
  - [ ] 접근성(A11y) 개선
- **검증:** 에러 페이지 동작, UX 일관성

#### #50. 테스트 및 배포 자동화

- **우선순위:** Medium | **의존성:** #48, #49
- **상세:**
  - [ ] E2E 테스트 (Playwright)
  - [ ] 주요 플로우 단위 테스트
  - [ ] Vercel 배포 설정
  - [ ] 환경 변수 유효성 검사
  - [ ] CI/CD 파이프라인 구성
  - [ ] SEO 메타 태그 전체 점검
  - [ ] 크로스 브라우저 테스트
- **검증:** E2E 테스트 통과, 배포 정상, 성능 기준 충족
