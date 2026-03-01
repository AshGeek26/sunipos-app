import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";

export type AppRole = "owner" | "cashier" | null;

interface AuthState {
  session: Session | null;
  user: User | null;
  appRole: AppRole;
  initialized: boolean;

  setSession: (session: Session | null) => void;
  setInitialized: (v: boolean) => void;
  getAccessToken: () => string | null;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  appRole: null,
  initialized: false,

  setSession: (session) => {
    const user = session?.user ?? null;
    const appRole = (user?.app_metadata?.role as AppRole) ?? null;
    set({ session, user, appRole });
  },

  setInitialized: (initialized) => set({ initialized }),

  getAccessToken: () => {
    const { session } = get();
    return session?.access_token ?? null;
  },

  reset: () =>
    set({ session: null, user: null, appRole: null }),
}));
