"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Profile } from "@/types";
import { MOCK_PROFILES } from "@/data/mockData";

const AUTH_STORAGE_KEY = "prompt-market:auth";

interface AuthState {
  isLoggedIn: boolean;
  currentUser: Profile | null;
}

interface AuthContextValue extends AuthState {
  login: (asAdmin?: boolean) => void;
  logout: () => void;
  updateProfile: (data: Partial<Profile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadAuthState(): AuthState {
  if (typeof window === "undefined") {
    return { isLoggedIn: false, currentUser: null };
  }
  const raw = localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) return { isLoggedIn: false, currentUser: null };
  return JSON.parse(raw) as AuthState;
}

function saveAuthState(state: AuthState) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isLoggedIn: false,
    currentUser: null,
  });

  useEffect(() => {
    setAuthState(loadAuthState());
  }, []);

  const login = useCallback((asAdmin = false) => {
    const user = asAdmin ? MOCK_PROFILES[1] : MOCK_PROFILES[0];
    const newState: AuthState = { isLoggedIn: true, currentUser: user };
    saveAuthState(newState);
    setAuthState(newState);
  }, []);

  const logout = useCallback(() => {
    const newState: AuthState = { isLoggedIn: false, currentUser: null };
    saveAuthState(newState);
    setAuthState(newState);
  }, []);

  const updateProfile = useCallback(
    (data: Partial<Profile>) => {
      if (!authState.currentUser) return;
      const updated = { ...authState.currentUser, ...data };
      const newState: AuthState = { isLoggedIn: true, currentUser: updated };
      saveAuthState(newState);
      setAuthState(newState);
    },
    [authState.currentUser],
  );

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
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
