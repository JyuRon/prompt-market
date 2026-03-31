"use client";

import { loadTossPayments } from "@tosspayments/payment-sdk";

export type TossFlowType = "cart" | "buyNow";

interface PreparePaymentRequest {
  flowType: TossFlowType;
  promptId?: string;
}

interface PreparePaymentResponse {
  clientKey: string;
  orderId: string;
  orderName: string;
  amount: number;
  successUrl: string;
  failUrl: string;
  customerEmail?: string;
  customerName?: string;
}

export async function openTossPayment(input: PreparePaymentRequest) {
  const response = await fetch("/api/payments/prepare", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error("결제 준비에 실패했습니다.");
  }

  const data = (await response.json()) as PreparePaymentResponse;
  const tossPayments = await loadTossPayments(data.clientKey);

  const successUrl = new URL(data.successUrl);
  successUrl.searchParams.set("flowType", input.flowType);
  if (input.promptId) {
    successUrl.searchParams.set("promptId", input.promptId);
  }

  const failUrl = new URL(data.failUrl);
  failUrl.searchParams.set("flowType", input.flowType);
  if (input.promptId) {
    failUrl.searchParams.set("promptId", input.promptId);
  }

  await tossPayments.requestPayment("카드", {
    orderId: data.orderId,
    orderName: data.orderName,
    amount: data.amount,
    successUrl: successUrl.toString(),
    failUrl: failUrl.toString(),
    customerEmail: data.customerEmail,
    customerName: data.customerName,
  });
}
