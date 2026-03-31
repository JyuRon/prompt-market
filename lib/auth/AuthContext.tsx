"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  type ReactNode,
} from "react";
import type { Profile } from "@/types";

interface AuthState {
  isLoggedIn: boolean;
  currentUser: Profile | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  logout: () => Promise<void>;
  updateProfile: (data: Partial<Profile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function clerkUserToProfile(
  user: Exclude<ReturnType<typeof useUser>["user"], null | undefined>,
): Profile {
  const email = user.primaryEmailAddress?.emailAddress ?? "";
  const fromEmail = email.includes("@") ? email.split("@")[0]! : "";
  const nickname =
    (user.unsafeMetadata?.nickname as string | undefined) ??
    user.firstName ??
    user.username ??
    (fromEmail || "User");
  const isAdmin = Boolean(user.publicMetadata?.is_admin);

  return {
    id: user.id,
    email,
    nickname,
    avatar_url: user.imageUrl ?? null,
    is_admin: isAdmin,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();

  const currentUser = useMemo(
    () => (user ? clerkUserToProfile(user) : null),
    [user],
  );

  const isLoggedIn = Boolean(user);
  const isLoading = !isLoaded;

  const logout = useCallback(async () => {
    await signOut();
  }, [signOut]);

  const updateProfile = useCallback(
    async (data: Partial<Profile>) => {
      if (!user) return;

      if (data.nickname !== undefined) {
        await user.update({
          unsafeMetadata: {
            ...user.unsafeMetadata,
            nickname: data.nickname,
          },
        });
      }
    },
    [user],
  );

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        currentUser,
        isLoading,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
