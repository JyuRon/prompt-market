# 레거시 마이그레이션

## `upgrade_uuid_to_clerk_text.sql`

- **언제**: 예전 스키마(`profiles.id` 등이 `uuid` + `auth.users` FK)와 예전 RLS(`auth.uid()`)를 이미 적용한 DB만.
- **효과**: 사용자 식별 컬럼을 `text`(Clerk `user_...`)로 바꾸고, 루트의 `002_rls.sql`과 같은 정책·함수로 맞춥니다.
- **이후**: Storage 를 아직 `auth.uid()` 정책으로 두었다면 `../004_storage.sql` 을 다시 실행해 아바타 정책을 `clerk_sub` 기준으로 맞추세요.

신규 프로젝트는 이 폴더를 쓰지 않고 `../001_schema.sql` → `002` → … 순서만 보면 됩니다.
