import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface OnboardingState {
  _hydrated: boolean;

  // Profile step
  phone: string;

  // Identity step
  ghanaCardNumber: string;
  firstName: string;
  lastName: string;
  dob: string;

  // Business step
  businessName: string;
  businessCategory: string;
  businessLocationLat: number | null;
  businessLocationLng: number | null;
  businessLocationAddress: string;

  // Payment step
  settlementType: "momo" | "bank" | "";
  bankCode: string;
  accountNumber: string;
  settlementBusinessName: string;

  setField: <K extends keyof OnboardingState>(
    key: K,
    value: OnboardingState[K],
  ) => void;
  reset: () => void;
}

const initialState = {
  _hydrated: false,
  phone: "",
  ghanaCardNumber: "",
  firstName: "",
  lastName: "",
  dob: "",
  businessName: "",
  businessCategory: "",
  businessLocationLat: null as number | null,
  businessLocationLng: null as number | null,
  businessLocationAddress: "",
  settlementType: "" as "" | "momo" | "bank",
  bankCode: "",
  accountNumber: "",
  settlementBusinessName: "",
};

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      ...initialState,
      setField: (key, value) =>
        set({ [key]: value } as Partial<OnboardingState>),
      reset: () => set(initialState),
    }),
    {
      name: "sunipos-onboarding",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => {
        const { setField, reset, _hydrated, ...data } = state;
        return data;
      },
      onRehydrateStorage: () => () => {
        useOnboardingStore.setState({ _hydrated: true });
      },
    },
  ),
);
