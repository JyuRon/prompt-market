-- =============================================
-- 001: 스키마 (Clerk + Supabase Third-Party Auth 기준)
-- =============================================
-- Supabase SQL Editor에서 실행. 빈 프로젝트 또는 새 public 스키마에 적합합니다.
--
-- 사용자 ID는 Clerk 의 user_... 문자열을 그대로 쓰므로 text 입니다.
-- auth.users FK / Supabase Auth 전용 트리거는 사용하지 않습니다.
-- 프로필 행은 Clerk 웹훅 또는 앱에서 upsert 하세요.
-- =============================================

-- ── profiles ────────────────────────────────
create table if not exists public.profiles (
  id          text        primary key,
  email       text        not null,
  nickname    text        not null default '',
  avatar_url  text,
  is_admin    boolean     not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── prompts ──────────────────────────────────
create table if not exists public.prompts (
  id             uuid        primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  title          text        not null,
  description    text        not null default '',
  price          integer     not null default 0 check (price >= 0),
  prompt_text    text        not null default '',
  image_urls     text[]      not null default '{}',
  tags           text[]      not null default '{}',
  category       text        not null default '',
  author_id      text        references public.profiles (id) on delete set null,
  rating         numeric(3,1) not null default 0.0,
  review_count   integer     not null default 0,
  download_count integer     not null default 0,
  view_count     integer     not null default 0,
  file_url       text,
  is_published   boolean     not null default true
);

-- ── carts ─────────────────────────────────────
create table if not exists public.carts (
  id         bigint      primary key generated always as identity,
  created_at timestamptz not null default now(),
  user_id    text        not null references public.profiles (id) on delete cascade,
  prompt_id  uuid        not null references public.prompts (id) on delete cascade,
  unique (user_id, prompt_id)
);

-- ── purchases ─────────────────────────────────
create table if not exists public.purchases (
  id               uuid        primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  buyer_id         text        not null references public.profiles (id) on delete cascade,
  prompt_id        uuid        not null references public.prompts (id) on delete restrict,
  payment_order_id text        not null unique
);

-- ── seller_waitlist ───────────────────────────
create table if not exists public.seller_waitlist (
  id            uuid        primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  name          text        not null,
  email         text        not null,
  portfolio_url text        not null default '',
  categories    text[]      not null default '{}',
  message       text        not null default '',
  processed     boolean     not null default false
);

-- ── 인덱스 ────────────────────────────────────
create index if not exists idx_prompts_is_published on public.prompts (is_published);
create index if not exists idx_prompts_category on public.prompts (category);
create index if not exists idx_prompts_author_id on public.prompts (author_id);
create index if not exists idx_prompts_rating on public.prompts (rating desc);
create index if not exists idx_prompts_view_count on public.prompts (view_count desc);
create index if not exists idx_prompts_created_at on public.prompts (created_at desc);
create index if not exists idx_carts_user_id on public.carts (user_id);
create index if not exists idx_purchases_buyer_id on public.purchases (buyer_id);
create index if not exists idx_purchases_prompt_id on public.purchases (prompt_id);
create index if not exists idx_seller_waitlist_email on public.seller_waitlist (email);

-- ── updated_at 자동 갱신 ──────────────────────
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profiles_updated on public.profiles;
create trigger on_profiles_updated
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();
