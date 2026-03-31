"use client";

import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export default function PaymentFailPage() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const message = searchParams.get("message");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="bg-card rounded-lg border border-border p-8 space-y-4">
          <h1 className="text-2xl font-bold">결제에 실패했습니다</h1>
          <p className="text-muted-foreground">
            {message ?? "결제가 취소되었거나 승인에 실패했습니다."}
          </p>
          {code ? (
            <p className="text-xs text-muted-foreground">오류 코드: {code}</p>
          ) : null}
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/cart">장바구니로 이동</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/prompts">프롬프트 둘러보기</Link>
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
