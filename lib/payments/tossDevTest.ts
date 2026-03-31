export interface TossLineItem {
  promptId: string;
  title: string;
  price: number;
}

export interface TossPaymentCustomer {
  id: string;
  email?: string;
  name?: string;
}

export type TossFlowType = "cart" | "buyNow";

export interface TossPaymentBuildInput {
  flowType: TossFlowType;
  items: TossLineItem[];
  customer: TossPaymentCustomer;
  origin: string;
}

export interface TossPaymentRequestPayload {
  orderId: string;
  orderName: string;
  amount: number;
  successUrl: string;
  failUrl: string;
  customerEmail?: string;
  customerName?: string;
  metadata: Record<string, string>;
}

export interface TossSuccessQuery {
  paymentKey?: string | null;
  orderId?: string | null;
  amount?: string | null;
}

export interface TossValidationResult {
  ok: boolean;
  reason?: string;
}

function normalizeOrigin(origin: string): string {
  return origin.endsWith("/") ? origin.slice(0, -1) : origin;
}

function sanitizeToken(value: string): string {
  return value.replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "user";
}

function makeOrderName(items: TossLineItem[]): string {
  if (items.length === 1) return items[0]!.title;
  return `${items[0]!.title} 외 ${items.length - 1}건`;
}

export function createTossOrderId(
  flowType: TossFlowType,
  customerId: string,
): string {
  const safeCustomerId = sanitizeToken(customerId);
  return `${flowType}_${Date.now()}_${safeCustomerId}`.slice(0, 64);
}

export function buildTossPaymentRequest(
  input: TossPaymentBuildInput,
): TossPaymentRequestPayload {
  if (input.items.length === 0) {
    throw new Error("items must not be empty");
  }

  const amount = input.items.reduce((sum, item) => sum + item.price, 0);
  const flowType = input.flowType;
  const orderId = createTossOrderId(flowType, input.customer.id);
  const orderName = makeOrderName(input.items);
  const baseOrigin = normalizeOrigin(input.origin);

  return {
    orderId,
    orderName,
    amount,
    successUrl: `${baseOrigin}/payments/success`,
    failUrl: `${baseOrigin}/payments/fail`,
    customerEmail: input.customer.email,
    customerName: input.customer.name,
    metadata: {
      flowType,
      itemCount: String(input.items.length),
      promptIds: input.items.map((item) => item.promptId).join(","),
    },
  };
}

export function validateTossRedirectSuccess(
  query: TossSuccessQuery,
  expected: { orderId: string; amount: number },
): TossValidationResult {
  if (!query.paymentKey) {
    return { ok: false, reason: "paymentKey is required" };
  }

  if (query.orderId !== expected.orderId) {
    return { ok: false, reason: "orderId mismatch" };
  }

  const parsedAmount = Number(query.amount);
  if (!Number.isFinite(parsedAmount)) {
    return { ok: false, reason: "amount is invalid" };
  }

  if (parsedAmount !== expected.amount) {
    return { ok: false, reason: "amount mismatch" };
  }

  return { ok: true };
}
