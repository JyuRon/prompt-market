"use client";

import { SignUp } from "@clerk/nextjs";
import { useLocale } from "next-intl";

function useLocalizedAuthPaths() {
  const locale = useLocale();
  const prefix = locale === "ko" ? "" : `/${locale}`;
  return {
    signIn: `${prefix}/auth/login`,
    home: prefix ? `${prefix}/` : "/",
  };
}

export default function SignupPage() {
  const { signIn, home } = useLocalizedAuthPaths();

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-8">
      <SignUp
        routing="hash"
        signInUrl={signIn}
        forceRedirectUrl={home}
        fallbackRedirectUrl={home}
      />
    </div>
  );
}
