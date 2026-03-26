import type { Purchase } from "@/types";
import type { IPurchaseRepository } from "../interfaces";

const STORAGE_KEY = "prompt-market:purchases";

function getStorage(): Purchase[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as Purchase[]) : [];
}

function setStorage(purchases: Purchase[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(purchases));
}

export class LocalStoragePurchaseRepository implements IPurchaseRepository {
  async getByUserId(userId: string): Promise<Purchase[]> {
    return getStorage()
      .filter((p) => p.user_id === userId)
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
  }

  async create(data: Omit<Purchase, "id" | "created_at">): Promise<Purchase> {
    const purchases = getStorage();
    const newPurchase: Purchase = {
      ...data,
      id: `purchase-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      created_at: new Date().toISOString(),
    };
    purchases.push(newPurchase);
    setStorage(purchases);
    return newPurchase;
  }

  async getById(id: string): Promise<Purchase | null> {
    return getStorage().find((p) => p.id === id) ?? null;
  }

  async hasUserPurchased(userId: string, promptId: string): Promise<boolean> {
    return getStorage().some(
      (p) => p.user_id === userId && p.prompt_id === promptId,
    );
  }
}
