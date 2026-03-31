import { auth } from "@clerk/nextjs/server";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

/**
 * Route Handler / Server Action / Server Component에서 Supabase 호출 시 사용합니다.
 * Clerk `getToken()`으로 발급된 JWT가 Supabase Third-Party Auth와 맞물립니다.
 *
 * `accessToken` 사용 시 `supabase.auth.getUser()` 등은 사용할 수 없습니다.
 * 사용자 ID는 `import { auth } from '@clerk/nextjs/server'` 의 `userId`를 사용하세요.
 */
export async function createClient() {
  const { getToken } = await auth();

  return createSupabaseClient<Database>(
    getSupabaseUrl(),
    getSupabaseAnonKey(),
    {
      async accessToken() {
        return (await getToken()) ?? null;
      },
    },
  );
}
