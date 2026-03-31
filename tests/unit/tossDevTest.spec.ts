import { describe, expect, it } from "vitest";
import {
  buildTossPaymentRequest,
  validateTossRedirectSuccess,
} from "../../lib/payments/tossDevTest";

describe("buildTossPaymentRequest", () => {
  it("builds cart payload with total amount and grouped order name", () => {
    const payload = buildTossPaymentRequest({
      flowType: "cart",
      origin: "http://localhost:3000",
      customer: {
        id: "user-123",
        email: "buyer@example.com",
        name: "테스터",
      },
      items: [
        { promptId: "p1", title: "프롬프트 A", price: 1000 },
        { promptId: "p2", title: "프롬프트 B", price: 2000 },
      ],
    });

    expect(payload.amount).toBe(3000);
    expect(payload.orderName).toBe("프롬프트 A 외 1건");
    expect(payload.successUrl).toBe("http://localhost:3000/payments/success");
    expect(payload.failUrl).toBe("http://localhost:3000/payments/fail");
    expect(payload.metadata.flowType).toBe("cart");
    expect(payload.metadata.promptIds).toBe("p1,p2");
  });

  it("builds buy-now payload with single item title", () => {
    const payload = buildTossPaymentRequest({
      flowType: "buyNow",
      origin: "http://localhost:3000/",
      customer: { id: "user@unsafe#id" },
      items: [{ promptId: "p3", title: "프롬프트 C", price: 4500 }],
    });

    expect(payload.amount).toBe(4500);
    expect(payload.orderName).toBe("프롬프트 C");
    expect(payload.orderId.startsWith("buyNow_")).toBe(true);
  });
});

describe("validateTossRedirectSuccess", () => {
  it("passes when paymentKey/orderId/amount match expected values", () => {
    const result = validateTossRedirectSuccess(
      { paymentKey: "pay_123", orderId: "order_1", amount: "5000" },
      { orderId: "order_1", amount: 5000 },
    );
    expect(result).toEqual({ ok: true });
  });

  it("fails when amount does not match server amount", () => {
    const result = validateTossRedirectSuccess(
      { paymentKey: "pay_123", orderId: "order_1", amount: "5100" },
      { orderId: "order_1", amount: 5000 },
    );

    expect(result.ok).toBe(false);
    expect(result.reason).toBe("amount mismatch");
  });
});
