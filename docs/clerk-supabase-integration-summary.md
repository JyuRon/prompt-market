# Clerk · Supabase 통합 및 작업 요약

이 문서는 Prompt Market 프로젝트에 **Clerk**(인증)와 **Supabase**(DB/스토리지)를 붙이면서 수행한 작업과 트러블슈팅을 요약합니다.  
제품 요구사항은 `docs/PRD.md`를 기준으로 합니다.

---

## 1. Clerk (Next.js App Router)

### 1.1 설치 및 버전

- 패키지: `@clerk/nextjs` (pnpm 사용).
- **Next.js**는 Clerk peer 의존성 충족을 위해 **15.5.14**로 올렸습니다 (기존 14.x → 15.x).
- pnpm v10에서 `@clerk/shared`의 postinstall이 막히면 `pnpm-workspace.yaml`의 `allowBuilds`에 `'@clerk/shared': true` 추가.

### 1.2 미들웨어 (중요)

- **Next.js 15**에서는 실제로 로드되는 파일명이 **`middleware.ts`** (프로젝트 루트 또는 `src/`).
  - Next.js 미들웨어 규약: [https://nextjs.org/docs/app/api-reference/file-conventions/middleware](https://nextjs.org/docs/app/api-reference/file-conventions/middleware)
- **`proxy.ts`만** 두면 `auth()`가 `clerkMiddleware()`를 감지하지 못하는 오류가 납니다.
  - Clerk 안내: [https://clerk.com/err/auth-middleware](https://clerk.com/err/auth-middleware)
- `clerkMiddleware()` 레퍼런스: [https://clerk.com/docs/references/nextjs/clerk-middleware](https://clerk.com/docs/references/nextjs/clerk-middleware)
- 현재: `middleware.ts`에서 `clerkMiddleware()` + **next-intl** 로케일 미들웨어를 함께 사용합니다.

### 1.3 레이아웃 (`ClerkProvider`)

- **`ClerkProvider`**는 `app/[locale]/layout.tsx`에 둡니다. `next-intl` 로케일(`ko` / `en`)과 맞춰 **`@clerk/localizations`**의 `koKR` / `enUS`를 `localization` prop으로 넘깁니다.
- `app/layout.tsx`는 `<html>` / `<body>`만 두고, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` 검증은 로케일 레이아웃에서 합니다.
- 로그인 UI는 앱 헤더(`components/header.tsx`)와 로그인/회원가입 페이지에서 처리합니다.

### 1.3.1 Clerk 컴포넌트 한국어 (공식 로컬라이제이션)

- 패키지: `@clerk/localizations` ([Localization 가이드](https://clerk.com/docs/guides/customizing-clerk/localization)).
- `import { koKR, enUS } from '@clerk/localizations'` 후 `locale === 'ko' ? koKR : enUS`를 `ClerkProvider`에 전달합니다.
- Account Portal 호스트 UI는 여전히 영어일 수 있습니다(문서상 동작). 커스텀 문구는 `localization` 객체로 키 단위 오버라이드 가능합니다.

### 1.4 로그인 UI 전환 (Supabase Auth 제거)

- `lib/auth/AuthContext.tsx`: **`useUser` / `useClerk`** 기반. 프로필은 Clerk `unsafeMetadata.nickname`, 관리자는 **`publicMetadata.is_admin`**.
- 로그인/회원가입: **`SignIn` / `SignUp`** 컴포넌트.
- **`routing="hash"`** 사용: path 기반과 달리 catch-all 라우트 없이도 동작이 단순하고, i18n prefix(`as-needed`)와의 불일치로 인한 런타임 오류를 줄이기 쉽습니다.
- 구식 API 사용 금지: `SignedIn`/`SignedOut` → **`Show`**, `authMiddleware` → **`clerkMiddleware`**.

### 1.5 SignIn 설정 관련 오류

- **“SignIn이 올바르게 설정되지 않음”**: path 라우팅 시 `[[...rest]]` catch-all 권장 또는 `routing="hash"` 대안.
- **`[object Object]`**: 객체가 Error처럼 표시될 때 — path/대시보드 URL 불일치, 또는 키 누락 등. **hash 라우팅 + `publishableKey` 명시 + `.next` 삭제 후 재빌드**로 대응.

### 1.6 빌드 캐시 오류

- **`Cannot find module ... vendor-chunks/@clerk+nextjs@...`**: `.next` 캐시 불일치.
- 조치: `rm -rf .next` 후 `pnpm build` / dev 재시작.

---

## 2. Clerk + Supabase (공식 권장: Third-Party Auth, 2025)

### 2.1 배경

- **JWT 템플릿** 방식은 **2025-04-01 이후 deprecated**; **Supabase 대시보드에서 Clerk를 Third-Party Auth로 등록**하는 방식이 권장됩니다.
- Supabase Third-Party Auth 개요: [https://supabase.com/docs/guides/auth/third-party/overview](https://supabase.com/docs/guides/auth/third-party/overview)
- RLS 개요: [https://supabase.com/docs/guides/auth/row-level-security](https://supabase.com/docs/guides/auth/row-level-security)
- Clerk에서 Supabase로 사용자 동기화가 필요하면 Webhooks: [https://clerk.com/docs/guides/development/webhooks/overview](https://clerk.com/docs/guides/development/webhooks/overview)
- 참고: [Clerk — Integrate Supabase with Clerk](https://clerk.com/docs/guides/development/integrations/databases/supabase), [Supabase — Clerk](https://supabase.com/docs/guides/auth/third-party/clerk).

### 2.2 대시보드 필수 설정

1. Clerk Dashboard → **Supabase integration** 활성화 → **Clerk 도메인** 복사.
   - 통합 설정 진입: [https://dashboard.clerk.com/setup/supabase](https://dashboard.clerk.com/setup/supabase)
   - Clerk 홈 대시보드: [https://dashboard.clerk.com/](https://dashboard.clerk.com/)
2. Supabase Dashboard → **Authentication → Third Party → Clerk** → 도메인 붙여넣기.
   - 프로젝트별 경로(예시, `_`는 프로젝트 ref로 치환): [https://supabase.com/dashboard/project/\_/auth/third-party](https://supabase.com/dashboard/project/_/auth/third-party)
3. (선택) Supabase에서 테이블·RLS 편집: [SQL Editor](https://supabase.com/dashboard/project/_/sql/new)
4. (선택) Supabase **Project URL / anon 키** 확인: [Data API 설정](https://supabase.com/dashboard/project/_/settings/api)

### 2.3 앱 코드 패턴

- **브라우저**: `createClient`(`@supabase/supabase-js`)에  
  `{ async accessToken() { return session?.getToken() ?? null } }`  
  (`useSession`과 함께 사용 — `lib/supabase/clerk-browser.ts`, `RepositoryContext`에서 주입).
- **서버**: `auth()`의 `getToken()`으로 동일 패턴 (`lib/supabase/server.ts`).
- **`accessToken` 옵션을 쓰면 `supabase.auth.*`는 사용 불가** (SDK가 막음). 사용자 ID는 **`auth()`의 `userId`** 또는 클라이언트의 Clerk 훅 사용.

### 2.4 미들웨어

- 예전 **Supabase Auth 쿠키 갱신**(`lib/supabase/middleware.ts`의 `updateSession`)은 **제거**했습니다. 인증은 Clerk JWT → Supabase로 전달.

### 2.5 API 예시

- `app/api/download/[id]/route.ts`: 로그인 여부는 **`auth().userId`**, 구매 조회는 Clerk JWT가 실린 Supabase 클라이언트로 수행 (`buyer_id`와 `userId` 일치 전제).

### 2.6 스토리지 헬퍼

- `lib/storage/supabaseStorage.ts`: 각 함수가 **첫 인자로 `SupabaseClient`**를 받도록 변경 (호출 측에서 Clerk 토큰 클라이언트 전달).

### 2.7 DB / RLS

- **실행 순서·역할**은 `docs/migrations/README.md`를 기준으로 합니다.
- **신규**: `001_schema.sql`(Clerk용 `text` id) → `002_rls.sql`(`clerk_sub`, `is_admin`, RLS) → `003_seed.sql`(선택) → `004_storage.sql`.
- **예전 DB**(uuid + `auth.users` + `auth.uid()` RLS를 이미 쓴 경우): `docs/migrations/legacy/upgrade_uuid_to_clerk_text.sql` 한 번 적용 후, Storage 정책은 `004_storage.sql`로 `clerk_sub`와 맞춥니다.

---

## 3. 환경 변수 (예시)

| 변수                                                                        | 용도                                                            |
| --------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`                                         | Clerk                                                           |
| `NEXT_PUBLIC_SUPABASE_URL`                                                  | Supabase 프로젝트 URL                                           |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` 또는 `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon(public) 키 (`lib/supabase/env.ts`에서 둘 다 지원) |

`.env`는 `.gitignore`에 포함하는 것이 일반적입니다.

---

## 4. 로컬 개발 시 권장 절차

1. 의존성: `pnpm install`
2. Clerk + Supabase 대시보드 연동 완료
3. 문제 시: `rm -rf .next` 후 `pnpm dev` 또는 `pnpm build`
4. 개발 서버는 로컬에서 직접 실행 (에이전트가 대신 켜지 않도록)

---

## 5. 문서·참고 링크

### Clerk

| 설명                                | URL                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Next.js Quickstart                  | [https://clerk.com/docs/nextjs/getting-started/quickstart](https://clerk.com/docs/nextjs/getting-started/quickstart)                                   |
| `clerkMiddleware()`                 | [https://clerk.com/docs/references/nextjs/clerk-middleware](https://clerk.com/docs/references/nextjs/clerk-middleware)                                 |
| `auth()` (App Router)               | [https://clerk.com/docs/references/nextjs/app-router/auth](https://clerk.com/docs/references/nextjs/app-router/auth)                                   |
| Supabase DB 통합 (본 가이드의 원문) | [https://clerk.com/docs/guides/development/integrations/databases/supabase](https://clerk.com/docs/guides/development/integrations/databases/supabase) |
| Changelog — Supabase 연동 (2025-03) | [https://clerk.com/changelog/2025-03-31-supabase-integration](https://clerk.com/changelog/2025-03-31-supabase-integration)                             |
| `auth-middleware` 오류 설명         | [https://clerk.com/err/auth-middleware](https://clerk.com/err/auth-middleware)                                                                         |
| Components 개요                     | [https://clerk.com/docs/reference/components/overview](https://clerk.com/docs/reference/components/overview)                                           |
| Organizations                       | [https://clerk.com/docs/guides/organizations/overview](https://clerk.com/docs/guides/organizations/overview)                                           |
| Webhooks 개요                       | [https://clerk.com/docs/guides/development/webhooks/overview](https://clerk.com/docs/guides/development/webhooks/overview)                             |
| 대시보드 홈                         | [https://dashboard.clerk.com/](https://dashboard.clerk.com/)                                                                                           |
| Supabase 연동 설정 화면             | [https://dashboard.clerk.com/setup/supabase](https://dashboard.clerk.com/setup/supabase)                                                               |

### Supabase

| 설명                                                   | URL                                                                                                                      |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| Third-Party — Clerk                                    | [https://supabase.com/docs/guides/auth/third-party/clerk](https://supabase.com/docs/guides/auth/third-party/clerk)       |
| Third-Party Auth 개요                                  | [https://supabase.com/docs/guides/auth/third-party/overview](https://supabase.com/docs/guides/auth/third-party/overview) |
| Row Level Security                                     | [https://supabase.com/docs/guides/auth/row-level-security](https://supabase.com/docs/guides/auth/row-level-security)     |
| 대시보드 — Third Party 인증 (경로에 프로젝트 ref 필요) | [https://supabase.com/dashboard/project/\_/auth/third-party](https://supabase.com/dashboard/project/_/auth/third-party)  |
| 대시보드 — SQL Editor                                  | [https://supabase.com/dashboard/project/\_/sql/new](https://supabase.com/dashboard/project/_/sql/new)                    |
| 대시보드 — Data API / 키                               | [https://supabase.com/dashboard/project/\_/settings/api](https://supabase.com/dashboard/project/_/settings/api)          |

### Next.js

| 설명                                           | URL                                                                                                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Middleware 파일 규약                           | [https://nextjs.org/docs/app/api-reference/file-conventions/middleware](https://nextjs.org/docs/app/api-reference/file-conventions/middleware)                           |
| `generate-metadata` / `metadataBase` 경고 관련 | [https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase](https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase) |

### 예제 저장소

- [https://github.com/clerk/clerk-supabase-nextjs](https://github.com/clerk/clerk-supabase-nextjs)

---

_작성 목적: 위 작업들의 맥락과 재현/운영 시 체크포인트를 한 파일에 모은 것입니다._
