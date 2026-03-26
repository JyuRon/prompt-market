import type {
  Prompt,
  CartItem,
  Purchase,
  Profile,
  SellerWaitlist,
  PromptCategory,
  SortOption,
} from "@/types";

export interface IPromptRepository {
  getAll(): Promise<Prompt[]>;
  getById(id: string): Promise<Prompt | null>;
  create(prompt: Omit<Prompt, "id" | "created_at">): Promise<Prompt>;
  update(id: string, data: Partial<Prompt>): Promise<Prompt | null>;
  delete(id: string): Promise<boolean>;
  search(params: {
    query?: string;
    category?: PromptCategory;
    sort?: SortOption;
  }): Promise<Prompt[]>;
}

export interface ICartRepository {
  getByUserId(userId: string): Promise<CartItem[]>;
  add(userId: string, promptId: string): Promise<CartItem>;
  remove(userId: string, promptId: string): Promise<boolean>;
  clear(userId: string): Promise<boolean>;
}

export interface IPurchaseRepository {
  getByUserId(userId: string): Promise<Purchase[]>;
  create(purchase: Omit<Purchase, "id" | "created_at">): Promise<Purchase>;
  getById(id: string): Promise<Purchase | null>;
  hasUserPurchased(userId: string, promptId: string): Promise<boolean>;
}

export interface IProfileRepository {
  getById(id: string): Promise<Profile | null>;
  update(id: string, data: Partial<Profile>): Promise<Profile | null>;
  create(profile: Profile): Promise<Profile>;
}

export interface ISellerWaitlistRepository {
  create(
    entry: Omit<SellerWaitlist, "id" | "created_at" | "processed">,
  ): Promise<SellerWaitlist>;
  getAll(): Promise<SellerWaitlist[]>;
  hasSubmitted(email: string): Promise<boolean>;
}
