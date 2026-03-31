"use client";

import { useSession } from "@clerk/nextjs";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import type {
  IPromptRepository,
  ICartRepository,
  IPurchaseRepository,
  IProfileRepository,
  ISellerWaitlistRepository,
} from "@/lib/repositories/interfaces";
import {
  SupabasePromptRepository,
  SupabaseCartRepository,
  SupabasePurchaseRepository,
  SupabaseProfileRepository,
  SupabaseSellerWaitlistRepository,
} from "@/lib/repositories/supabase";
import { createClerkSupabaseBrowserClient } from "@/lib/supabase/clerk-browser";

interface RepositoryContextValue {
  promptRepo: IPromptRepository;
  cartRepo: ICartRepository;
  purchaseRepo: IPurchaseRepository;
  profileRepo: IProfileRepository;
  sellerWaitlistRepo: ISellerWaitlistRepository;
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null);

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();

  const repos = useMemo<RepositoryContextValue>(() => {
    const supabase = createClerkSupabaseBrowserClient(
      () => session?.getToken() ?? Promise.resolve(null),
    );
    return {
      promptRepo: new SupabasePromptRepository(supabase),
      cartRepo: new SupabaseCartRepository(supabase),
      purchaseRepo: new SupabasePurchaseRepository(supabase),
      profileRepo: new SupabaseProfileRepository(supabase),
      sellerWaitlistRepo: new SupabaseSellerWaitlistRepository(supabase),
    };
  }, [session]);

  return (
    <RepositoryContext.Provider value={repos}>
      {children}
    </RepositoryContext.Provider>
  );
}

export function useRepository() {
  const ctx = useContext(RepositoryContext);
  if (!ctx) {
    throw new Error("useRepository must be used within a RepositoryProvider");
  }
  return ctx;
}
