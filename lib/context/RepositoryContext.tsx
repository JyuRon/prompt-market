"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type {
  IPromptRepository,
  ICartRepository,
  IPurchaseRepository,
  IProfileRepository,
  ISellerWaitlistRepository,
} from "@/lib/repositories/interfaces";
import {
  LocalStoragePromptRepository,
  LocalStorageCartRepository,
  LocalStoragePurchaseRepository,
  LocalStorageProfileRepository,
  LocalStorageSellerWaitlistRepository,
} from "@/lib/repositories/localStorage";

interface RepositoryContextValue {
  promptRepo: IPromptRepository;
  cartRepo: ICartRepository;
  purchaseRepo: IPurchaseRepository;
  profileRepo: IProfileRepository;
  sellerWaitlistRepo: ISellerWaitlistRepository;
}

const RepositoryContext = createContext<RepositoryContextValue | null>(null);

export function RepositoryProvider({ children }: { children: ReactNode }) {
  const repos = useMemo<RepositoryContextValue>(
    () => ({
      promptRepo: new LocalStoragePromptRepository(),
      cartRepo: new LocalStorageCartRepository(),
      purchaseRepo: new LocalStoragePurchaseRepository(),
      profileRepo: new LocalStorageProfileRepository(),
      sellerWaitlistRepo: new LocalStorageSellerWaitlistRepository(),
    }),
    [],
  );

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
