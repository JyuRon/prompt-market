export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          nickname: string;
          avatar_url: string | null;
          updated_at: string;
        };
        Insert: {
          id: string;
          nickname?: string;
          avatar_url?: string | null;
          updated_at?: string;
        };
        Update: {
          id?: string;
          nickname?: string;
          avatar_url?: string | null;
          updated_at?: string;
        };
      };
      prompts: {
        Row: {
          id: string;
          created_at: string;
          title: string;
          description: string;
          price: number;
          prompt_text: string;
          image_urls: string[];
          tags: string[];
          rating: number;
          review_count: number;
          download_count: number;
          view_count: number;
          file_url: string | null;
          is_published: boolean;
        };
        Insert: {
          id?: string;
          created_at?: string;
          title: string;
          description: string;
          price: number;
          prompt_text: string;
          image_urls?: string[];
          tags?: string[];
          rating?: number;
          review_count?: number;
          download_count?: number;
          view_count?: number;
          file_url?: string | null;
          is_published?: boolean;
        };
        Update: {
          id?: string;
          created_at?: string;
          title?: string;
          description?: string;
          price?: number;
          prompt_text?: string;
          image_urls?: string[];
          tags?: string[];
          rating?: number;
          review_count?: number;
          download_count?: number;
          view_count?: number;
          file_url?: string | null;
          is_published?: boolean;
        };
      };
      carts: {
        Row: {
          id: number;
          created_at: string;
          user_id: string;
          prompt_id: string;
        };
        Insert: {
          id?: number;
          created_at?: string;
          user_id: string;
          prompt_id: string;
        };
        Update: {
          id?: number;
          created_at?: string;
          user_id?: string;
          prompt_id?: string;
        };
      };
      purchases: {
        Row: {
          id: string;
          created_at: string;
          buyer_id: string;
          prompt_id: string;
          payment_order_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          buyer_id: string;
          prompt_id: string;
          payment_order_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          buyer_id?: string;
          prompt_id?: string;
          payment_order_id?: string;
        };
      };
      seller_waitlist: {
        Row: {
          id: string;
          created_at: string;
          name: string;
          email: string;
          portfolio_url: string;
          categories: string[];
          message: string;
          processed: boolean;
        };
        Insert: {
          id?: string;
          created_at?: string;
          name: string;
          email: string;
          portfolio_url: string;
          categories?: string[];
          message: string;
          processed?: boolean;
        };
        Update: {
          id?: string;
          created_at?: string;
          name?: string;
          email?: string;
          portfolio_url?: string;
          categories?: string[];
          message?: string;
          processed?: boolean;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type InsertTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];

export type UpdateTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
