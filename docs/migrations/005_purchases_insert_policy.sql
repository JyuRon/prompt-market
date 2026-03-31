-- =============================================
-- 005: purchases insert 정책 수정
-- =============================================
-- 문제:
-- 기존 정책이 purchases INSERT를 admin만 허용하여
-- 일반 사용자의 buyNow/checkout이 RLS로 실패함.
--
-- 해결:
-- 구매자 본인(clerk_sub = buyer_id) INSERT 허용 정책 추가.
-- =============================================

drop policy if exists "purchases: service insert" on public.purchases;
drop policy if exists "purchases: buyer insert" on public.purchases;
drop policy if exists "purchases: admin insert" on public.purchases;

create policy "purchases: buyer insert"
  on public.purchases for insert
  with check (public.clerk_sub() <> '' and public.clerk_sub() = buyer_id);

create policy "purchases: admin insert"
  on public.purchases for insert
  with check (public.is_admin());
