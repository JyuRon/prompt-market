"use client";

import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/lib/auth/AuthContext";
import { useRepository } from "@/lib/context/RepositoryContext";
import type { CartItem, Prompt } from "@/types";

export interface CartItemWithPrompt extends CartItem {
  prompt: Prompt | null;
}

export function useCart() {
  const { currentUser } = useAuth();
  const { cartRepo, promptRepo, purchaseRepo } = useRepository();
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
    for (const item of items) {
      await purchaseRepo.create({
        user_id: userId,
        prompt_id: item.prompt_id,
        payment_order_id: `mock-order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
    }
    await cartRepo.clear(userId);
    await refresh();
    return true;
  }, [userId, items, purchaseRepo, cartRepo, refresh]);

  const buyNow = useCallback(
    async (promptId: string) => {
      if (!userId) return false;
      await purchaseRepo.create({
        user_id: userId,
        prompt_id: promptId,
        payment_order_id: `mock-order-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      });
      const wasInCart = items.some((item) => item.prompt_id === promptId);
      if (wasInCart) {
        await cartRepo.remove(userId, promptId);
      }
      await refresh();
      return true;
    },
    [userId, items, purchaseRepo, cartRepo, refresh],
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
