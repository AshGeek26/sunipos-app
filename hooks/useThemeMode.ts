import { useEffect } from "react";
import { useColorScheme } from "react-native";
import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ThemeMode } from "@/lib/colors";

const STORAGE_KEY = "sunipos:themeMode";

interface ThemeState {
  mode: ThemeMode;
  setMode: (m: ThemeMode) => void;
  toggle: () => void;
  loadPersisted: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  mode: "dark",
  setMode: (mode) => {
    set({ mode });
    AsyncStorage.setItem(STORAGE_KEY, mode);
  },
  toggle: () => {
    const next = get().mode === "dark" ? "light" : "dark";
    get().setMode(next);
  },
  loadPersisted: async () => {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") {
      set({ mode: stored });
    }
  },
}));

export function useThemeMode(): ThemeMode {
  return useThemeStore((s) => s.mode);
}
