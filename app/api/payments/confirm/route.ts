import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getTossSecretKey } from "@/lib/payments/env";
import { createClient } from "@/lib/supabase/server";

type FlowType = "cart" | "buyNow";

interface ConfirmBody {
  paymentKey?: string;
  orderId?: string;
  amount?: number;
  flowType?: FlowType;
  promptId?: string;
}

function makeBasicAuth(secretKey: string): string {
  return `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as ConfirmBody;
  const { paymentKey, orderId, amount, flowType, promptId } = body;

  if (!paymentKey || !orderId || typeof amount !== "number" || !flowType) {
    return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
  }

  if (flowType !== "cart" && flowType !== "buyNow") {
    return NextResponse.json({ message: "Invalid flowType" }, { status: 400 });
  }

  const supabase = await createClient();

  if (flowType === "buyNow") {
    if (!promptId) {
      return NextResponse.json(
        { message: "promptId is required" },
        { status: 400 },
      );
    }

    const { count: existingCount } = await supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("payment_order_id", orderId);

    if ((existingCount ?? 0) > 0) {
      return NextResponse.json({ ok: true, alreadyProcessed: true });
    }

    const { data: prompt, error: promptError } = await supabase
      .from("prompts")
      .select("id, price")
      .eq("id", promptId)
      .single();

    if (promptError || !prompt) {
      return NextResponse.json(
        { message: "Prompt not found" },
        { status: 404 },
      );
    }

    if (prompt.price !== amount) {
      return NextResponse.json({ message: "Amount mismatch" }, { status: 400 });
    }

    const tossResponse = await fetch(
      "https://api.tosspayments.com/v1/payments/confirm",
      {
        method: "POST",
        headers: {
          Authorization: makeBasicAuth(getTossSecretKey()),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ paymentKey, orderId, amount }),
      },
    );

    if (!tossResponse.ok) {
      const errorBody = await tossResponse.json().catch(() => null);
      return NextResponse.json(
        { message: "Toss confirm failed", error: errorBody },
        { status: 400 },
      );
    }

    const { error: purchaseError } = await supabase.from("purchases").insert({
      buyer_id: userId,
      prompt_id: promptId,
      payment_order_id: orderId,
    });

    if (purchaseError) {
      return NextResponse.json(
        { message: purchaseError.message },
        { status: 400 },
      );
    }

    await supabase
      .from("carts")
      .delete()
      .eq("user_id", userId)
      .eq("prompt_id", promptId);

    return NextResponse.json({ ok: true });
  }

  const { data: cartRows, error: cartError } = await supabase
    .from("carts")
    .select("prompt_id, prompts:prompts(price)")
    .eq("user_id", userId);

  if (cartError) {
    return NextResponse.json({ message: cartError.message }, { status: 400 });
  }

  if (!cartRows || cartRows.length === 0) {
    return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
  }

  const cartItems = cartRows
    .map((row) => {
      const prompt = row.prompts as { price: number } | null;
      if (!prompt) return null;
      return { promptId: row.prompt_id, price: prompt.price };
    })
    .filter((value): value is { promptId: string; price: number } =>
      Boolean(value),
    );

  if (cartItems.length === 0) {
    return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
  }

  const expectedAmount = cartItems.reduce((sum, item) => sum + item.price, 0);
  if (expectedAmount !== amount) {
    return NextResponse.json({ message: "Amount mismatch" }, { status: 400 });
  }

  const { count: existingCartOrderCount } = await supabase
    .from("purchases")
    .select("id", { count: "exact", head: true })
    .like("payment_order_id", `${orderId}:%`);

  if ((existingCartOrderCount ?? 0) > 0) {
    return NextResponse.json({ ok: true, alreadyProcessed: true });
  }

  const tossResponse = await fetch(
    "https://api.tosspayments.com/v1/payments/confirm",
    {
      method: "POST",
      headers: {
        Authorization: makeBasicAuth(getTossSecretKey()),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ paymentKey, orderId, amount }),
    },
  );

  if (!tossResponse.ok) {
    const errorBody = await tossResponse.json().catch(() => null);
    return NextResponse.json(
      { message: "Toss confirm failed", error: errorBody },
      { status: 400 },
    );
  }

  const purchaseRows = cartItems.map((item) => ({
    buyer_id: userId,
    prompt_id: item.promptId,
    payment_order_id: `${orderId}:${item.promptId}`,
  }));

  const { error: insertError } = await supabase
    .from("purchases")
    .insert(purchaseRows);
  if (insertError) {
    return NextResponse.json({ message: insertError.message }, { status: 400 });
  }

  const { error: clearError } = await supabase
    .from("carts")
    .delete()
    .eq("user_id", userId);
  if (clearError) {
    return NextResponse.json({ message: clearError.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
