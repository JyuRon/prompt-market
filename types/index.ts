export interface Prompt {
  id: string;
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
  category: PromptCategory;
  author: Author;
  created_at: string;
}

export interface Author {
  id: string;
  nickname: string;
  avatar_url: string | null;
}

export type PromptCategory =
  | "AI Art"
  | "Writing"
  | "Marketing"
  | "Development"
  | "Business";

export const PROMPT_CATEGORIES: PromptCategory[] = [
  "AI Art",
  "Writing",
  "Marketing",
  "Development",
  "Business",
];

export interface CartItem {
  user_id: string;
  prompt_id: string;
  created_at: string;
}

export interface Purchase {
  id: string;
  user_id: string;
  prompt_id: string;
  payment_order_id: string;
  created_at: string;
}

export interface Profile {
  id: string;
  email: string;
  nickname: string;
  avatar_url: string | null;
  is_admin: boolean;
}

export interface SellerWaitlist {
  id: string;
  name: string;
  email: string;
  portfolio_url: string;
  categories: string[];
  introduction: string;
  created_at: string;
  processed: boolean;
}

export type SortOption =
  | "popular"
  | "newest"
  | "price_asc"
  | "price_desc"
  | "rating";

export interface PromptFilters {
  search?: string;
  category?: PromptCategory;
  sort?: SortOption;
  page?: number;
}
