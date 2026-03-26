import type { Prompt, PromptCategory, SortOption } from "@/types";
import type { IPromptRepository } from "../interfaces";
import { MOCK_PROMPTS } from "@/data/mockData";

const STORAGE_KEY = "prompt-market:prompts";

function getStorage(): Prompt[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(MOCK_PROMPTS));
    return [...MOCK_PROMPTS];
  }
  return JSON.parse(raw) as Prompt[];
}

function setStorage(prompts: Prompt[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

export class LocalStoragePromptRepository implements IPromptRepository {
  async getAll(): Promise<Prompt[]> {
    return getStorage().filter((p) => p.is_published);
  }

  async getById(id: string): Promise<Prompt | null> {
    return getStorage().find((p) => p.id === id) ?? null;
  }

  async create(data: Omit<Prompt, "id" | "created_at">): Promise<Prompt> {
    const prompts = getStorage();
    const newPrompt: Prompt = {
      ...data,
      id: `prompt-${Date.now()}`,
      created_at: new Date().toISOString(),
    };
    prompts.push(newPrompt);
    setStorage(prompts);
    return newPrompt;
  }

  async update(id: string, data: Partial<Prompt>): Promise<Prompt | null> {
    const prompts = getStorage();
    const index = prompts.findIndex((p) => p.id === id);
    if (index === -1) return null;
    prompts[index] = { ...prompts[index], ...data };
    setStorage(prompts);
    return prompts[index];
  }

  async delete(id: string): Promise<boolean> {
    const prompts = getStorage();
    const filtered = prompts.filter((p) => p.id !== id);
    if (filtered.length === prompts.length) return false;
    setStorage(filtered);
    return true;
  }

  async search(params: {
    query?: string;
    category?: PromptCategory;
    sort?: SortOption;
  }): Promise<Prompt[]> {
    let results = getStorage().filter((p) => p.is_published);

    if (params.query) {
      const q = params.query.toLowerCase();
      results = results.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q),
      );
    }

    if (params.category) {
      results = results.filter((p) => p.category === params.category);
    }

    switch (params.sort) {
      case "popular":
        results.sort((a, b) => b.view_count - a.view_count);
        break;
      case "newest":
        results.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        break;
      case "price_asc":
        results.sort((a, b) => a.price - b.price);
        break;
      case "price_desc":
        results.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        results.sort((a, b) => b.rating - a.rating);
        break;
      default:
        results.sort((a, b) => b.rating - a.rating);
    }

    return results;
  }
}
