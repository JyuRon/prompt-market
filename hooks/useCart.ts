"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useRepository } from "@/lib/context/RepositoryContext";
import { openTossPayment } from "@/lib/payments/tossClient";
import type { CartItem, Prompt } from "@/types";

export interface CartItemWithPrompt extends CartItem {
  prompt: Prompt | null;
}

export function useCart() {
  const { currentUser } = useAuth();
  const { cartRepo, promptRepo } = useRepository();
  const [items, setItems] = useState<CartItem[]>([]);
  const [itemsWithPrompt, setItemsWithPrompt] = useState<CartItemWithPrompt[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(false);

  const userId = currentUser?.id;

  const refresh = useCallback(async () => {
    if (!userId) {
      setItems([]);
      setItemsWithPrompt([]);
      return;
    }
    setIsLoading(true);
    try {
      const cartItems = await cartRepo.getByUserId(userId);
      setItems(cartItems);

      const withPrompts = await Promise.all(
        cartItems.map(async (item) => ({
          ...item,
          prompt: await promptRepo.getById(item.prompt_id),
        })),
      );
      setItemsWithPrompt(withPrompts);
    } finally {
      setIsLoading(false);
    }
  }, [userId, cartRepo, promptRepo]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addToCart = useCallback(
    async (promptId: string) => {
      if (!userId) return false;
      await cartRepo.add(userId, promptId);
      await refresh();
      return true;
    },
    [userId, cartRepo, refresh],
  );

  const removeFromCart = useCallback(
    async (promptId: string) => {
      if (!userId) return false;
      await cartRepo.remove(userId, promptId);
      await refresh();
      return true;
    },
    [userId, cartRepo, refresh],
  );

  const clearCart = useCallback(async () => {
    if (!userId) return false;
    await cartRepo.clear(userId);
    await refresh();
    return true;
  }, [userId, cartRepo, refresh]);

  const checkout = useCallback(async () => {
    if (!userId || items.length === 0) return false;
    await openTossPayment({ flowType: "cart" });
    return true;
  }, [userId, items]);

  const buyNow = useCallback(
    async (promptId: string) => {
      if (!userId) return false;
      await openTossPayment({ flowType: "buyNow", promptId });
      return true;
    },
    [userId],
  );

  const totalPrice = itemsWithPrompt.reduce(
    (sum, item) => sum + (item.prompt?.price ?? 0),
    0,
  );

  const isInCart = useCallback(
    (promptId: string) => items.some((item) => item.prompt_id === promptId),
    [items],
  );

  return {
    items,
    itemsWithPrompt,
    isLoading,
    count: items.length,
    totalPrice,
    addToCart,
    removeFromCart,
    clearCart,
    checkout,
    buyNow,
    isInCart,
    refresh,
  };
}
