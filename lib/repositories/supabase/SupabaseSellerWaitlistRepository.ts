import type { SupabaseClient } from "@supabase/supabase-js";
import { throwNormalized } from "@/lib/supabase/errors";
import type { Database } from "@/types/supabase";
import type { SellerWaitlist } from "@/types";
import type { ISellerWaitlistRepository } from "../interfaces";

export class SupabaseSellerWaitlistRepository implements ISellerWaitlistRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async create(
    entry: Omit<SellerWaitlist, "id" | "created_at" | "processed">,
  ): Promise<SellerWaitlist> {
    const { data, error } = await this.supabase
      .from("seller_waitlist")
      .insert({
        name: entry.name,
        email: entry.email,
        portfolio_url: entry.portfolio_url,
        categories: entry.categories,
        message: entry.introduction,
      })
      .select()
      .single();

    if (error) throwNormalized(error);
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      portfolio_url: data.portfolio_url,
      categories: data.categories ?? [],
      introduction: data.message,
      created_at: data.created_at,
      processed: data.processed,
    };
  }

  async getAll(): Promise<SellerWaitlist[]> {
    const { data, error } = await this.supabase
      .from("seller_waitlist")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throwNormalized(error);
    return (data ?? []).map((row) => ({
      id: row.id,
      name: row.name,
      email: row.email,
      portfolio_url: row.portfolio_url,
      categories: row.categories ?? [],
      introduction: row.message,
      created_at: row.created_at,
      processed: row.processed,
    }));
  }

  async hasSubmitted(email: string): Promise<boolean> {
    const { count, error } = await this.supabase
      .from("seller_waitlist")
      .select("id", { count: "exact", head: true })
      .eq("email", email);

    if (error) return false;
    return (count ?? 0) > 0;
  }
}
