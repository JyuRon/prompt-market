-- =============================================
-- 002: RLS + Clerk JWT (clerk_sub / is_admin)
-- =============================================
-- 선행: 001_schema.sql
-- 대시보드: Clerk·Supabase Third-Party 연동 (README 참고)
-- 재실행: 아래 DROP 후 정책·함수를 다시 만듭니다.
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
drop policy if exists "purchases: buyer insert" on public.purchases;
drop policy if exists "purchases: admin insert" on public.purchases;

drop policy if exists "seller_waitlist: public insert" on public.seller_waitlist;
drop policy if exists "seller_waitlist: admin select" on public.seller_waitlist;
drop policy if exists "seller_waitlist: admin update" on public.seller_waitlist;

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

-- ── RLS 활성화 ────────────────────────────────
alter table public.profiles enable row level security;
alter table public.prompts enable row level security;
alter table public.carts enable row level security;
alter table public.purchases enable row level security;
alter table public.seller_waitlist enable row level security;

-- ── profiles ─────────────────────────────────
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

-- ── prompts ─────────────────────────────────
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

-- ── carts ───────────────────────────────────
create policy "carts: owner select"
  on public.carts for select
  using (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

create policy "carts: owner insert"
  on public.carts for insert
  with check (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

create policy "carts: owner delete"
  on public.carts for delete
  using (public.clerk_sub() <> '' and public.clerk_sub() = user_id);

-- ── purchases ───────────────────────────────
create policy "purchases: buyer select"
  on public.purchases for select
  using (public.clerk_sub() <> '' and public.clerk_sub() = buyer_id);

create policy "purchases: admin select all"
  on public.purchases for select
  using (public.is_admin());

create policy "purchases: buyer insert"
  on public.purchases for insert
  with check (public.clerk_sub() <> '' and public.clerk_sub() = buyer_id);

create policy "purchases: admin insert"
  on public.purchases for insert
  with check (public.is_admin());

-- ── seller_waitlist ─────────────────────────
create policy "seller_waitlist: public insert"
  on public.seller_waitlist for insert
  with check (true);

create policy "seller_waitlist: admin select"
  on public.seller_waitlist for select
  using (public.is_admin());

create policy "seller_waitlist: admin update"
  on public.seller_waitlist for update
  using (public.is_admin());
