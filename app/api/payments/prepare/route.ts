import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { getTossClientKey } from "@/lib/payments/env";
import { createTossOrderId } from "@/lib/payments/tossDevTest";
import { createClient } from "@/lib/supabase/server";

type FlowType = "cart" | "buyNow";

interface PrepareBody {
  flowType?: FlowType;
  promptId?: string;
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as PrepareBody;
  const flowType = body.flowType;

  if (flowType !== "cart" && flowType !== "buyNow") {
    return NextResponse.json({ message: "Invalid flowType" }, { status: 400 });
  }

  const supabase = await createClient();
  const origin = new URL(request.url).origin;

  if (flowType === "cart") {
    const { data, error } = await supabase
      .from("carts")
      .select("prompt_id, prompts:prompts(title, price)")
      .eq("user_id", userId);

    if (error) {
      return NextResponse.json({ message: error.message }, { status: 400 });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
    }

    const mapped = data
      .map((row) => {
        const prompt = row.prompts as { title: string; price: number } | null;
        if (!prompt) return null;
        return {
          promptId: row.prompt_id,
          title: prompt.title,
          price: prompt.price,
        };
      })
      .filter(
        (value): value is { promptId: string; title: string; price: number } =>
          Boolean(value),
      );

    if (mapped.length === 0) {
      return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
    }

    const amount = mapped.reduce((sum, item) => sum + item.price, 0);
    const firstTitle = mapped[0]!.title;
    const orderName =
      mapped.length === 1
        ? firstTitle
        : `${firstTitle} 외 ${mapped.length - 1}건`;

    return NextResponse.json({
      clientKey: getTossClientKey(),
      orderId: createTossOrderId("cart", userId),
      orderName,
      amount,
      successUrl: `${origin}/payments/success`,
      failUrl: `${origin}/payments/fail`,
    });
  }

  if (!body.promptId) {
    return NextResponse.json(
      { message: "promptId is required" },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("prompts")
    .select("id, title, price")
    .eq("id", body.promptId)
    .single();

  if (error || !data) {
    return NextResponse.json({ message: "Prompt not found" }, { status: 404 });
  }

  return NextResponse.json({
    clientKey: getTossClientKey(),
    orderId: createTossOrderId("buyNow", userId),
    orderName: data.title,
    amount: data.price,
    successUrl: `${origin}/payments/success`,
    failUrl: `${origin}/payments/fail`,
  });
}
