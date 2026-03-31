import { clerkMiddleware } from "@clerk/nextjs/server";
import createIntlMiddleware from "next-intl/middleware";
import {
  NextResponse,
  type NextFetchEvent,
  type NextRequest,
} from "next/server";
import { routing } from "./i18n/routing";

const intlMiddleware = createIntlMiddleware(routing);
const hasClerkEnv =
  Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
  Boolean(process.env.CLERK_SECRET_KEY);

/**
 * Clerk: `auth()` / 세션 — `clerkMiddleware()` 필수.
 * Supabase 인증은 Clerk Third-Party 연동으로 JWT를 사용하므로,
 * 예전 Supabase Auth 쿠키 갱신(`updateSession`)은 더 이상 사용하지 않습니다.
 * @see https://clerk.com/docs/guides/development/integrations/databases/supabase
 */
const clerkIntlMiddleware = clerkMiddleware(
  async (_auth, request: NextRequest) => {
    if (
      request.nextUrl.pathname.startsWith("/api/") ||
      request.nextUrl.pathname.startsWith("/trpc")
    ) {
      return NextResponse.next();
    }
    return intlMiddleware(request);
  },
);

export default function middleware(
  request: NextRequest,
  event: NextFetchEvent,
) {
  if (!hasClerkEnv) {
    if (
      request.nextUrl.pathname.startsWith("/api/") ||
      request.nextUrl.pathname.startsWith("/trpc")
    ) {
      return NextResponse.next();
    }
    return intlMiddleware(request);
  }

  try {
    return clerkIntlMiddleware(request, event);
  } catch (error) {
    console.error(
      "[middleware] Clerk middleware failed, fallback to intl only:",
      error,
    );
    if (
      request.nextUrl.pathname.startsWith("/api/") ||
      request.nextUrl.pathname.startsWith("/trpc")
    ) {
      return NextResponse.next();
    }
    return intlMiddleware(request);
  }
}

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
