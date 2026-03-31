"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

type Status = "loading" | "success" | "error";

export default function PaymentSuccessPage() {
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("결제 승인 처리 중입니다...");
  const searchParams = useSearchParams();

  const parsed = useMemo(() => {
    return {
      paymentKey: searchParams.get("paymentKey"),
      orderId: searchParams.get("orderId"),
      amount: searchParams.get("amount"),
      flowType: searchParams.get("flowType"),
      promptId: searchParams.get("promptId"),
    };
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function confirmPayment() {
      if (
        !parsed.paymentKey ||
        !parsed.orderId ||
        !parsed.amount ||
        !parsed.flowType
      ) {
        if (!active) return;
        setStatus("error");
        setMessage("결제 파라미터가 올바르지 않습니다.");
        return;
      }

      const amountNumber = Number(parsed.amount);
      if (!Number.isFinite(amountNumber)) {
        if (!active) return;
        setStatus("error");
        setMessage("결제 금액 파라미터가 올바르지 않습니다.");
        return;
      }

      const response = await fetch("/api/payments/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentKey: parsed.paymentKey,
          orderId: parsed.orderId,
          amount: amountNumber,
          flowType: parsed.flowType,
          promptId: parsed.promptId,
        }),
      });

      if (!active) return;

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;
        setStatus("error");
        setMessage(data?.message ?? "결제 승인에 실패했습니다.");
        return;
      }

      setStatus("success");
      setMessage("결제가 완료되었습니다.");
    }

    confirmPayment();
    return () => {
      active = false;
    };
  }, [parsed]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="bg-card rounded-lg border border-border p-8 space-y-4">
          <h1 className="text-2xl font-bold">결제 결과</h1>
          <p className="text-muted-foreground">{message}</p>
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/purchase-history">구매 내역 보기</Link>
            </Button>
            {status === "error" ? (
              <Button variant="outline" asChild>
                <Link href="/cart">장바구니로 돌아가기</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
