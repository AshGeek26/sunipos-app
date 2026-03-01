import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "sunipos:activeBusinessId";

interface BusinessState {
  activeBusinessId: string | null;
  setActiveBusinessId: (id: string) => void;
  loadPersistedId: () => Promise<void>;
  reset: () => void;
}

export const useBusinessStore = create<BusinessState>((set) => ({
  activeBusinessId: null,

  setActiveBusinessId: (id) => {
    set({ activeBusinessId: id });
    AsyncStorage.setItem(STORAGE_KEY, id);
  },

  loadPersistedId: async () => {
    const id = await AsyncStorage.getItem(STORAGE_KEY);
    if (id) set({ activeBusinessId: id });
  },

  reset: () => {
    set({ activeBusinessId: null });
    AsyncStorage.removeItem(STORAGE_KEY);
  },
}));
