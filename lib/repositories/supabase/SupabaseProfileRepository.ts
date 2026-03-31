import type { SupabaseClient } from "@supabase/supabase-js";
import { throwNormalized } from "@/lib/supabase/errors";
import type { Database } from "@/types/supabase";
import type { Profile } from "@/types";
import type { IProfileRepository } from "../interfaces";

export class SupabaseProfileRepository implements IProfileRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getById(id: string): Promise<Profile | null> {
    const { data, error } = await this.supabase
      .from("profiles")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return {
      id: data.id,
      email: data.email,
      nickname: data.nickname,
      avatar_url: data.avatar_url,
      is_admin: data.is_admin,
    };
  }

  async update(id: string, data: Partial<Profile>): Promise<Profile | null> {
    const { id: _id, email: _email, is_admin: _is_admin, ...updateData } = data;
    void _id;
    void _email;
    void _is_admin;

    const { data: updated, error } = await this.supabase
      .from("profiles")
      .update(updateData)
      .eq("id", id)
      .select()
      .single();

    if (error || !updated) return null;
    return {
      id: updated.id,
      email: updated.email,
      nickname: updated.nickname,
      avatar_url: updated.avatar_url,
      is_admin: updated.is_admin,
    };
  }

  async create(profile: Profile): Promise<Profile> {
    const { data, error } = await this.supabase
      .from("profiles")
      .insert({
        id: profile.id,
        email: profile.email,
        nickname: profile.nickname,
        avatar_url: profile.avatar_url,
        is_admin: profile.is_admin,
      })
      .select()
      .single();

    if (error) throwNormalized(error);
    return {
      id: data.id,
      email: data.email,
      nickname: data.nickname,
      avatar_url: data.avatar_url,
      is_admin: data.is_admin,
    };
  }
}
