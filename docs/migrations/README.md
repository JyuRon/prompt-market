# Supabase 마이그레이션 (Clerk 연동 기준)

이 폴더는 **Supabase SQL Editor**에서 위에서 아래 순으로 실행하는 것을 전제로 합니다.

## 대시보드 (SQL 이전에)

1. [Clerk — Supabase 연동](https://dashboard.clerk.com/setup/supabase): Clerk 도메인 복사
2. [Supabase — Third Party — Clerk](https://supabase.com/dashboard): 위 도메인 등록

자세한 설명: `docs/clerk-supabase-integration-summary.md`

## 신규 프로젝트 (권장 순서)

| 순서 | 파일              | 내용                                                    |
| ---- | ----------------- | ------------------------------------------------------- |
| 1    | `001_schema.sql`  | 테이블·인덱스·`profiles.id` 등 **text** (Clerk user id) |
| 2    | `002_rls.sql`     | `clerk_sub()`, `is_admin()`, RLS 정책 전체              |
| 3    | `003_seed.sql`    | 시드 (선택). `profiles`에 관리자 행이 있어야 함         |
| 4    | `004_storage.sql` | Storage 버킷·정책 (아바타는 `clerk_sub`)                |

## 기존 DB (예: 예전 `001`이 uuid + `auth.users` FK)

이미 **uuid 기반 001 + 002**를 적용한 DB는 위 파일을 그대로 다시 실행하지 마세요.

`legacy/upgrade_uuid_to_clerk_text.sql` 한 번 실행 후, 정책·함수는 **`002_rls.sql`** 내용과 동일해집니다. (중복이면 `002`의 `DROP` 블록으로 정리 가능)

## 파일 정리 이력

- 예전 `005`~`007`, 구 `002`(auth.uid 전용)는 **하나의 선형 시퀀스**로 통합되었습니다.
- 구버전 스크립트는 `legacy/`에 **업그레이드 전용**으로만 남겼습니다.
