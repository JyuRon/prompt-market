import type { Profile } from "@/types";
import type { IProfileRepository } from "../interfaces";
import { MOCK_PROFILES } from "@/data/mockData";

const STORAGE_KEY = "prompt-market:profiles";

function getStorage(): Profile[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PROFILES));
    return [...MOCK_PROFILES];
  }
  return JSON.parse(raw) as Profile[];
}

function setStorage(profiles: Profile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

export class LocalStorageProfileRepository implements IProfileRepository {
  async getById(id: string): Promise<Profile | null> {
    return getStorage().find((p) => p.id === id) ?? null;
  }

  async update(id: string, data: Partial<Profile>): Promise<Profile | null> {
    const profiles = getStorage();
    const index = profiles.findIndex((p) => p.id === id);
    if (index === -1) return null;
    profiles[index] = { ...profiles[index], ...data };
    setStorage(profiles);
    return profiles[index];
  }

  async create(profile: Profile): Promise<Profile> {
    const profiles = getStorage();
    profiles.push(profile);
    setStorage(profiles);
    return profile;
  }
}
