-- =============================================
-- legacy: UUID 스키마 → Clerk text id 업그레이드
-- =============================================
-- 대상: 예전 001(uuid + auth.users FK) + 002(auth.uid) 를 이미 적용한 DB
-- 신규 프로젝트는 ../001_schema.sql 부터 쓰고 이 파일은 실행하지 않습니다.
--
-- 증상: invalid input syntax for type uuid: "user_..."
-- 순서: 정책 제거 → is_admin() 제거 → FK 제거 → 컬럼 text 전환 → FK 복구 →
--       ../002_rls.sql 과 동일한 함수·정책 재생성
-- =============================================

drop policy if exists "profiles: self select" on public.profiles;
drop policy if exists "profiles: self update" on public.profiles;
drop policy if exists "profiles: admin select all" on public.profiles;
drop policy if exists "profiles: select published authors" on public.profiles;

drop policy if exists "prompts: public read published" on public.prompts;
drop policy if exists "prompts: admin insert" on public.prompts;
drop policy if exists "prompts: admin update" on public.prompts;
drop policy if exists "prompts: admin delete" on public.prompts;

drop policy if exists "carts: owner select" on public.carts;
drop policy if exists "carts: owner insert" on public.carts;
drop policy if exists "carts: owner delete" on public.carts;

drop policy if exists "purchases: buyer select" on public.purchases;
drop policy if exists "purchases: admin select all" on public.purchases;
drop policy if exists "purchases: service insert" on public.purchases;

drop policy if exists "seller_waitlist: public insert" on public.seller_waitlist;
drop policy if exists "seller_waitlist: admin select" on public.seller_waitlist;
drop policy if exists "seller_waitlist: admin update" on public.seller_waitlist;

drop function if exists public.is_admin() cascade;

alter table public.prompts
  drop constraint if exists prompts_author_id_fkey;

do $$
declare
  r record;
begin
  for r in
    select c.conname::text as cname,
           format('%I.%I', n.nspname, rel.relname) as tbl
    from pg_constraint c
    join pg_class rel on c.conrelid = rel.oid
    join pg_namespace n on rel.relnamespace = n.oid
    join pg_class ref on c.confrelid = ref.oid
    join pg_namespace nref on ref.relnamespace = nref.oid
    where c.contype = 'f'
      and n.nspname = 'public'
      and nref.nspname = 'auth'
      and ref.relname = 'users'
      and rel.relname in ('profiles', 'carts', 'purchases')
  loop
    execute format('alter table %s drop constraint %I', r.tbl, r.cname);
  end loop;
end $$;

alter table public.profiles
  alter column id type text using id::text;

alter table public.prompts
  alter column author_id type text using author_id::text;

alter table public.carts
  alter column user_id type text using user_id::text;

alter table public.purchases
  alter column buyer_id type text using buyer_id::text;

alter table public.prompts
  add constraint prompts_author_id_fkey
  foreign key (author_id)
  references public.profiles (id)
  on delete set null;

drop trigger if exists on_auth_user_created on auth.users;

-- 아래는 ../002_rls.sql 과 동일 (DROP 블록 제외)
create or replace function public.clerk_sub()
returns text
language sql
stable
as $$
  select coalesce((select auth.jwt()->>'sub'), '');
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select coalesce(
    (
      select p.is_admin
      from public.profiles p
      where p.id = public.clerk_sub()
    ),
    false
  );
$$;

alter table public.profiles enable row level security;
alter table public.prompts enable row level security;
alter table public.carts enable row level security;
alter table public.purchases enable row level security;
alter table public.seller_waitlist enable row level security;

create policy "profiles: self select"
  on public.profiles for select
  using (public.clerk_sub() <> '' and public.clerk_sub() = id);

create policy "profiles: self update"
  on public.profiles for update
  using (public.clerk_sub() <> '' and public.clerk_sub() = id)
  with check (public.clerk_sub() <> '' and public.clerk_sub() = id);

create policy "profiles: admin select all"
  on public.profiles for select
  using (public.is_admin());

create policy "profiles: select published authors"
  on public.profiles for select
  using (
    exists (
      select 1
      from public.prompts pr
      where pr.author_id = profiles.id
        and pr.is_published = true
    )
  );

create policy "prompts: public read published"
  on public.prompts for select
  using (is_published = true or public.is_admin());

create policy "prompts: admin insert"
  on public.prompts for insert
  with check (public.is_admin());

create policy "prompts: admin update"
  on public.prompts for update
  using (public.is_admin());

create policy "prompts: admin delete"
  on public.prompts for delete
  using (public.is_admin());

create policy "carts: owner select"
  on public.carts for select
  using (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

create policy "carts: owner insert"
  on public.carts for insert
  with check (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

create policy "carts: owner delete"
  on public.carts for delete
  using (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

create policy "purchases: buyer select"
  on public.purchases for select
  using (public.clerk_sub() <> '' and public.clerk_sub() = buyer_id);

create policy "purchases: admin select all"
  on public.purchases for select
  using (public.is_admin());

create policy "purchases: service insert"
  on public.purchases for insert
  with check (public.is_admin());

create policy "seller_waitlist: public insert"
  on public.seller_waitlist for insert
  with check (true);

create policy "seller_waitlist: admin select"
  on public.seller_waitlist for select
  using (public.is_admin());

create policy "seller_waitlist: admin update"
  on public.seller_waitlist for update
  using (public.is_admin());
