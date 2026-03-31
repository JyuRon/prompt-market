import type { SupabaseClient } from "@supabase/supabase-js";
import { throwNormalized } from "@/lib/supabase/errors";
import type { Database } from "@/types/supabase";
import type { Prompt, PromptCategory, SortOption } from "@/types";
import type { IPromptRepository } from "../interfaces";

type SupabasePromptRow = Database["public"]["Tables"]["prompts"]["Row"] & {
  author: {
    id: string;
    nickname: string;
    avatar_url: string | null;
  } | null;
};

function rowToPrompt(row: SupabasePromptRow): Prompt {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    price: row.price,
    prompt_text: row.prompt_text,
    image_urls: row.image_urls ?? [],
    tags: row.tags ?? [],
    category: (row.category as PromptCategory) ?? "AI Art",
    author: row.author
      ? {
          id: row.author.id,
          nickname: row.author.nickname,
          avatar_url: row.author.avatar_url,
        }
      : { id: "", nickname: "알 수 없음", avatar_url: null },
    rating: Number(row.rating),
    review_count: row.review_count,
    download_count: row.download_count,
    view_count: row.view_count,
    file_url: row.file_url,
    is_published: row.is_published,
    created_at: row.created_at,
  };
}

export class SupabasePromptRepository implements IPromptRepository {
  constructor(private supabase: SupabaseClient<Database>) {}

  async getAll(): Promise<Prompt[]> {
    const { data, error } = await this.supabase
      .from("prompts")
      .select("*, author:profiles!author_id(id, nickname, avatar_url)")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) throwNormalized(error);
    return (data as SupabasePromptRow[]).map(rowToPrompt);
  }

  async getById(id: string): Promise<Prompt | null> {
    const { data, error } = await this.supabase
      .from("prompts")
      .select("*, author:profiles!author_id(id, nickname, avatar_url)")
      .eq("id", id)
      .single();

    if (error || !data) return null;
    return rowToPrompt(data as SupabasePromptRow);
  }

  async create(prompt: Omit<Prompt, "id" | "created_at">): Promise<Prompt> {
    const { author, category, ...rest } = prompt;
    const { data, error } = await this.supabase
      .from("prompts")
      .insert({
        ...rest,
        category,
        author_id: author.id || null,
      })
      .select("*, author:profiles!author_id(id, nickname, avatar_url)")
      .single();

    if (error) throwNormalized(error);
    return rowToPrompt(data as SupabasePromptRow);
  }

  async update(id: string, data: Partial<Prompt>): Promise<Prompt | null> {
    const { author, id: _id, created_at: _cat, ...rest } = data;
    void _id;
    void _cat;

    const updateData: Record<string, unknown> = { ...rest };
    if (author?.id) updateData.author_id = author.id;

    const { data: updated, error } = await this.supabase
      .from("prompts")
      .update(updateData)
      .eq("id", id)
      .select("*, author:profiles!author_id(id, nickname, avatar_url)")
      .single();

    if (error || !updated) return null;
    return rowToPrompt(updated as SupabasePromptRow);
  }

  async delete(id: string): Promise<boolean> {
    const { error } = await this.supabase.from("prompts").delete().eq("id", id);
    return !error;
  }

  async search(params: {
    query?: string;
    category?: PromptCategory;
    sort?: SortOption;
  }): Promise<Prompt[]> {
    let query = this.supabase
      .from("prompts")
      .select("*, author:profiles!author_id(id, nickname, avatar_url)")
      .eq("is_published", true);

    if (params.query) {
      query = query.or(
        `title.ilike.%${params.query}%,description.ilike.%${params.query}%`,
      );
    }

    if (params.category) {
      query = query.eq("category", params.category);
    }

    switch (params.sort) {
      case "popular":
        query = query.order("view_count", { ascending: false });
        break;
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "price_asc":
        query = query.order("price", { ascending: true });
        break;
      case "price_desc":
        query = query.order("price", { ascending: false });
        break;
      case "rating":
        query = query.order("rating", { ascending: false });
        break;
      default:
        query = query.order("rating", { ascending: false });
    }

    const { data, error } = await query;
    if (error) throwNormalized(error);
    return (data as SupabasePromptRow[]).map(rowToPrompt);
  }
}
