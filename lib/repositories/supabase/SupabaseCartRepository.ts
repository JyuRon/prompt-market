import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";
import { throwNormalized } from "@/lib/supabase/errors";
import type { CartItem } from "@/types";
import type { ICartRepository } from "../interfaces";

export class SupabaseCartRepository implements ICartRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getByUserId(userId: string): Promise<CartItem[]> {
    const { data, error } = await this.supabase
      .from("carts")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throwNormalized(error);
    return (data ?? []).map((row) => ({
      user_id: row.user_id,
      prompt_id: row.prompt_id,
      created_at: row.created_at,
    }));
  }

  async add(userId: string, promptId: string): Promise<CartItem> {
    const { data, error } = await this.supabase
      .from("carts")
      .upsert(
        { user_id: userId, prompt_id: promptId },
        { onConflict: "user_id,prompt_id" },
      )
      .select()
      .single();

    if (error) throwNormalized(error);
    return {
      user_id: data.user_id,
      prompt_id: data.prompt_id,
      created_at: data.created_at,
    };
  }

  async remove(userId: string, promptId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("carts")
      .delete()
      .eq("user_id", userId)
      .eq("prompt_id", promptId);
    return !error;
  }

  async clear(userId: string): Promise<boolean> {
    const { error } = await this.supabase
      .from("carts")
      .delete()
      .eq("user_id", userId);
    return !error;
  }
}
