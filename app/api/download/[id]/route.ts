import { auth } from "@clerk/nextjs/server";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { STORAGE_BUCKETS } from "@/lib/storage/supabaseStorage";

const SIGNED_URL_EXPIRES_IN = 60 * 5; // 5분

/**
 * GET /api/download/[id]
 * 구매자가 프롬프트 파일을 다운로드할 수 있는 서명 URL을 반환합니다.
 * - 로그인 필요
 * - 해당 프롬프트를 구매한 사용자만 접근 가능
 *
 * Clerk + Supabase 연동 시 `supabase.auth.getUser()`는 사용할 수 없습니다.
 * 사용자 식별은 Clerk `userId`, DB 접근은 Clerk JWT가 실린 Supabase 클라이언트로 합니다.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: promptId } = await params;
  const { userId } = await auth();

  if (!userId) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 },
    );
  }

  const supabase = await createClient();

  const { count } = await supabase
    .from("purchases")
    .select("id", { count: "exact", head: true })
    .eq("buyer_id", userId)
    .eq("prompt_id", promptId);

  if (!count || count === 0) {
    return NextResponse.json(
      { error: "구매한 상품만 다운로드할 수 있습니다." },
      { status: 403 },
    );
  }

  const { data: prompt } = await supabase
    .from("prompts")
    .select("file_url")
    .eq("id", promptId)
    .single();

  if (!prompt?.file_url) {
    return NextResponse.json(
      { error: "다운로드 파일이 없습니다." },
      { status: 404 },
    );
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.PROMPT_FILES)
    .createSignedUrl(prompt.file_url, SIGNED_URL_EXPIRES_IN);

  if (error || !data) {
    return NextResponse.json(
      { error: "서명 URL 생성에 실패했습니다." },
      { status: 500 },
    );
  }

  return NextResponse.json({ signedUrl: data.signedUrl });
}
