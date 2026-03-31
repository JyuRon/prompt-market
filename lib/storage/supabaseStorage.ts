import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

export const STORAGE_BUCKETS = {
  PROMPT_IMAGES: "prompt-images",
  AVATARS: "avatars",
  PROMPT_FILES: "prompt-files",
} as const;

const SIGNED_URL_EXPIRES_IN = 60 * 60; // 1시간 (초)

export type SupabaseClientForStorage = SupabaseClient<Database>;

/**
 * 프롬프트 대표 이미지 업로드
 */
export async function uploadPromptImage(
  supabase: SupabaseClientForStorage,
  file: File,
  promptId: string,
): Promise<{ url: string | null; error: string | null }> {
  const ext = file.name.split(".").pop();
  const path = `${promptId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.PROMPT_IMAGES)
    .upload(path, file, { upsert: true });

  if (error) return { url: null, error: error.message };

  const { data } = supabase.storage
    .from(STORAGE_BUCKETS.PROMPT_IMAGES)
    .getPublicUrl(path);

  return { url: data.publicUrl, error: null };
}

/**
 * 사용자 아바타 업로드
 */
export async function uploadAvatar(
  supabase: SupabaseClientForStorage,
  file: File,
  userId: string,
): Promise<{ url: string | null; error: string | null }> {
  const ext = file.name.split(".").pop();
  const path = `${userId}/avatar.${ext}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.AVATARS)
    .upload(path, file, { upsert: true });

  if (error) return { url: null, error: error.message };

  const { data } = supabase.storage
    .from(STORAGE_BUCKETS.AVATARS)
    .getPublicUrl(path);

  return { url: data.publicUrl, error: null };
}

/**
 * 프롬프트 다운로드 파일 업로드
 */
export async function uploadPromptFile(
  supabase: SupabaseClientForStorage,
  file: File,
  promptId: string,
): Promise<{ path: string | null; error: string | null }> {
  const ext = file.name.split(".").pop();
  const path = `${promptId}/file.${ext}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKETS.PROMPT_FILES)
    .upload(path, file, { upsert: true });

  if (error) return { path: null, error: error.message };
  return { path, error: null };
}

/**
 * 다운로드 파일용 서명 URL 생성
 */
export async function createSignedDownloadUrl(
  supabase: SupabaseClientForStorage,
  filePath: string,
  expiresIn = SIGNED_URL_EXPIRES_IN,
): Promise<{ signedUrl: string | null; error: string | null }> {
  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKETS.PROMPT_FILES)
    .createSignedUrl(filePath, expiresIn);

  if (error) return { signedUrl: null, error: error.message };
  return { signedUrl: data.signedUrl, error: null };
}
