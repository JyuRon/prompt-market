"use client";

import { SignIn } from "@clerk/nextjs";
import { useLocale } from "next-intl";

function useLocalizedAuthPaths() {
  const locale = useLocale();
  const prefix = locale === "ko" ? "" : `/${locale}`;
  return {
    signUp: `${prefix}/auth/signup`,
    home: prefix ? `${prefix}/` : "/",
  };
}

/**
 * hash 라우팅: path 기반과 달리 catch-all 세그먼트·URL 정확 일치가 필요 없어
 * i18n prefix(as-needed)와의 불일치로 인한 런타임 오류를 피하기 쉽습니다.
 */
export default function LoginPage() {
  const { signUp, home } = useLocalizedAuthPaths();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
      <SignIn
        routing="hash"
        signUpUrl={signUp}
        forceRedirectUrl={home}
        fallbackRedirectUrl={home}
      />
    </div>
  );
}
