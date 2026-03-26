import type { SellerWaitlist } from "@/types";
import type { ISellerWaitlistRepository } from "../interfaces";

const STORAGE_KEY = "prompt-market:seller-waitlist";

function getStorage(): SellerWaitlist[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SellerWaitlist[]) : [];
}

function setStorage(entries: SellerWaitlist[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export class LocalStorageSellerWaitlistRepository implements ISellerWaitlistRepository {
  async create(
    data: Omit<SellerWaitlist, "id" | "created_at" | "processed">,
  ): Promise<SellerWaitlist> {
    const entries = getStorage();
    const newEntry: SellerWaitlist = {
      ...data,
      id: `waitlist-${Date.now()}`,
      created_at: new Date().toISOString(),
      processed: false,
    };
    entries.push(newEntry);
    setStorage(entries);
    return newEntry;
  }

  async getAll(): Promise<SellerWaitlist[]> {
    return getStorage();
  }

  async hasSubmitted(email: string): Promise<boolean> {
    return getStorage().some(
      (entry) => entry.email.toLowerCase() === email.toLowerCase(),
    );
  }
}
