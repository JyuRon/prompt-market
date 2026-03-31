import type { SupabaseClient } from "@supabase/supabase-js";
import { throwNormalized } from "@/lib/supabase/errors";
import type { Database } from "@/types/supabase";
import type { Purchase } from "@/types";
import type { IPurchaseRepository } from "../interfaces";

export class SupabasePurchaseRepository implements IPurchaseRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getByUserId(userId: string): Promise<Purchase[]> {
    const { data, error } = await this.supabase
      .from("purchases")
      .select("*")
      .eq("buyer_id", userId)
      .order("created_at", { ascending: false });

    if (error) throwNormalized(error);
    return (data ?? []).map((row) => ({
      id: row.id,
      user_id: row.buyer_id,
      prompt_id: row.prompt_id,
      payment_order_id: row.payment_order_id,
      created_at: row.created_at,
    }));
  }

  async create(
    purchase: Omit<Purchase, "id" | "created_at">,
  ): Promise<Purchase> {
    const { data, error } = await this.supabase
      .from("purchases")
      .insert({
        buyer_id: purchase.user_id,
        prompt_id: purchase.prompt_id,
        payment_order_id: purchase.payment_order_id,
      })
      .select()
      .single();

    if (error) throwNormalized(error);
    return {
      id: data.id,
      user_id: data.buyer_id,
      prompt_id: data.prompt_id,
      payment_order_id: data.payment_order_id,
      created_at: data.created_at,
    };
  }

  async getById(id: string): Promise<Purchase | null> {
    const { data, error } = await this.supabase
      .from("purchases")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      user_id: data.buyer_id,
      prompt_id: data.prompt_id,
      payment_order_id: data.payment_order_id,
      created_at: data.created_at,
    };
  }

  async hasUserPurchased(userId: string, promptId: string): Promise<boolean> {
    const { count, error } = await this.supabase
      .from("purchases")
      .select("id", { count: "exact", head: true })
      .eq("buyer_id", userId)
      .eq("prompt_id", promptId);

    if (error) return false;
    return (count ?? 0) > 0;
  }
}
