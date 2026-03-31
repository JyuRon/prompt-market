"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

/**
 * Clerk 세션 토큰을 Supabase 요청에 실어 보냅니다 (네이티브 Third-Party Auth).
 * `accessToken` 사용 시 `supabase.auth.*` 는 사용할 수 없습니다 — 사용자 식별은 Clerk 훅/서버 `auth()`를 사용하세요.
 * @see https://clerk.com/docs/guides/development/integrations/databases/supabase
 */
export function createClerkSupabaseBrowserClient(
  getToken: () => Promise<string | null>,
): SupabaseClient<Database> {
  return createClient<Database>(getSupabaseUrl(), getSupabaseAnonKey(), {
    async accessToken() {
      return getToken();
    },
  });
}
