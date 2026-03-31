export function getTossClientKey(): string {
  const key = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY;
  if (!key) {
    throw new Error("Missing NEXT_PUBLIC_TOSS_CLIENT_KEY");
  }
  return key;
}

export function getTossSecretKey(): string {
  const key = process.env.TOSS_SECRET_KEY;
  if (!key) {
    throw new Error("Missing TOSS_SECRET_KEY");
  }
  return key;
}

export function getTossWebhookSecret(): string {
  const key = process.env.TOSS_WEBHOOK_SECRET;
  if (!key) {
    throw new Error("Missing TOSS_WEBHOOK_SECRET");
  }
  return key;
}
