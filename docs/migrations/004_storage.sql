-- =============================================
-- 004: Storage 버킷 및 정책
-- =============================================
-- 선행: 002_rls.sql (public.clerk_sub 함수 필요)
-- 아바타 경로 첫 세그먼트는 Clerk user id(user_...)와 같아야 합니다.
-- =============================================

insert into storage.buckets (id, name, public)
values
  ('prompt-images', 'prompt-images', true),
  ('avatars',       'avatars',       true),
  ('prompt-files',  'prompt-files',  false)
on conflict (id) do nothing;

-- prompt-images
drop policy if exists "prompt-images: public read" on storage.objects;
drop policy if exists "prompt-images: admin upload" on storage.objects;
drop policy if exists "prompt-images: admin update" on storage.objects;
drop policy if exists "prompt-images: admin delete" on storage.objects;

create policy "prompt-images: public read"
  on storage.objects for select
  using (bucket_id = 'prompt-images');

create policy "prompt-images: admin upload"
  on storage.objects for insert
  with check (
    bucket_id = 'prompt-images'
    and auth.role() = 'authenticated'
  );

create policy "prompt-images: admin update"
  on storage.objects for update
  using (
    bucket_id = 'prompt-images'
    and auth.role() = 'authenticated'
  );

create policy "prompt-images: admin delete"
  on storage.objects for delete
  using (
    bucket_id = 'prompt-images'
    and auth.role() = 'authenticated'
  );

-- avatars (Clerk JWT sub)
drop policy if exists "avatars: public read" on storage.objects;
drop policy if exists "avatars: owner upload" on storage.objects;
drop policy if exists "avatars: owner update" on storage.objects;

create policy "avatars: public read"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "avatars: owner upload"
  on storage.objects for insert
  with check (
    bucket_id = 'avatars'
    and public.clerk_sub() = (storage.foldername(name))[1]
  );

create policy "avatars: owner update"
  on storage.objects for update
  using (
    bucket_id = 'avatars'
    and public.clerk_sub() = (storage.foldername(name))[1]
  );

-- prompt-files (서명 URL은 API에서만)
drop policy if exists "prompt-files: service role only" on storage.objects;
drop policy if exists "prompt-files: admin upload" on storage.objects;

create policy "prompt-files: service role only"
  on storage.objects for select
  using (
    bucket_id = 'prompt-files'
    and auth.role() = 'service_role'
  );

create policy "prompt-files: admin upload"
  on storage.objects for insert
  with check (
    bucket_id = 'prompt-files'
    and auth.role() = 'authenticated'
  );
