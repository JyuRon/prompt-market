import type { CartItem } from "@/types";
import type { ICartRepository } from "../interfaces";

const STORAGE_KEY = "prompt-market:carts";

function getStorage(): CartItem[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as CartItem[]) : [];
}

function setStorage(items: CartItem[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export class LocalStorageCartRepository implements ICartRepository {
  async getByUserId(userId: string): Promise<CartItem[]> {
    return getStorage().filter((item) => item.user_id === userId);
  }

  async add(userId: string, promptId: string): Promise<CartItem> {
    const items = getStorage();
    const exists = items.find(
      (item) => item.user_id === userId && item.prompt_id === promptId,
    );
    if (exists) return exists;

    const newItem: CartItem = {
      user_id: userId,
      prompt_id: promptId,
      created_at: new Date().toISOString(),
    };
    items.push(newItem);
    setStorage(items);
    return newItem;
  }

  async remove(userId: string, promptId: string): Promise<boolean> {
    const items = getStorage();
    const filtered = items.filter(
      (item) => !(item.user_id === userId && item.prompt_id === promptId),
    );
    if (filtered.length === items.length) return false;
    setStorage(filtered);
    return true;
  }

  async clear(userId: string): Promise<boolean> {
    const items = getStorage();
    const filtered = items.filter((item) => item.user_id !== userId);
    setStorage(filtered);
    return true;
  }
}
