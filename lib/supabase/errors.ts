/**
 * Next.js 개발 오버레이는 Error가 아닌 throw 값을 `String()`으로 표시해 `[object Object]`가 될 수 있습니다.
 * Supabase/PostgREST 오류를 항상 표시 가능한 Error로 맞춥니다.
 */
export function toError(value: unknown): Error {
  if (value instanceof Error) {
    return value;
  }
  if (
    typeof value === "object" &&
    value !== null &&
    "message" in value &&
    typeof (value as { message: unknown }).message === "string"
  ) {
    return new Error((value as { message: string }).message);
  }
  try {
    return new Error(JSON.stringify(value));
  } catch {
    return new Error(String(value));
  }
}

export function throwNormalized(value: unknown): never {
  throw toError(value);
}
