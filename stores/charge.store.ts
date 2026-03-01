import { create } from "zustand";
import type { MobileProvider } from "@/types/transaction";

interface ChargeState {
  amount: string;
  customerPhone: string;
  provider: MobileProvider | null;
  transactionId: string | null;
  reference: string | null;
  requiresOtp: boolean;
  failureReason: string | null;
  customerName: string | null;

  setAmount: (v: string) => void;
  setCustomerPhone: (v: string) => void;
  setProvider: (v: MobileProvider | null) => void;
  setChargeResult: (txnId: string, ref: string, requiresOtp: boolean) => void;
  setFailureReason: (reason: string | null) => void;
  setCustomerName: (name: string | null) => void;
  reset: () => void;
}

export const useChargeStore = create<ChargeState>((set) => ({
  amount: "",
  customerPhone: "",
  provider: null,
  transactionId: null,
  reference: null,
  requiresOtp: false,
  failureReason: null,
  customerName: null,

  setAmount: (amount) => set({ amount }),
  setCustomerPhone: (customerPhone) => set({ customerPhone }),
  setProvider: (provider) => set({ provider }),
  setChargeResult: (transactionId, reference, requiresOtp) =>
    set({ transactionId, reference, requiresOtp }),
  setFailureReason: (failureReason) => set({ failureReason }),
  setCustomerName: (customerName) => set({ customerName }),
  reset: () =>
    set({
      amount: "",
      customerPhone: "",
      provider: null,
      transactionId: null,
      reference: null,
      requiresOtp: false,
      failureReason: null,
      customerName: null,
    }),
}));
