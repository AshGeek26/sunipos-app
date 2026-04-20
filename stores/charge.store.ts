import { create } from "zustand";
import type { MobileProvider } from "@/types/transaction";

interface ChargeState {
  amount: string;
  customerPhone: string;
  provider: MobileProvider | null;
  transactionId: string | null;
  reference: string | null;
  displayText: string | null;
  requiresOtp: boolean;
  failureReason: string | null;
  customerName: string | null;

  setAmount: (v: string) => void;
  setCustomerPhone: (v: string) => void;
  setProvider: (v: MobileProvider | null) => void;
  setChargeResult: (txnId: string, ref: string, requiresOtp: boolean, displayText?: string | null) => void;
  setFailureReason: (reason: string | null) => void;
  setCustomerName: (name: string | null) => void;
  prepareRetryDraft: (draft: {
    amount: string;
    customerPhone: string;
    provider: MobileProvider | null;
    customerName?: string | null;
  }) => void;
  reset: () => void;
}

export const useChargeStore = create<ChargeState>((set) => ({
  amount: "",
  customerPhone: "",
  provider: null,
  transactionId: null,
  reference: null,
  displayText: null,
  requiresOtp: false,
  failureReason: null,
  customerName: null,

  setAmount: (amount) => set({ amount }),
  setCustomerPhone: (customerPhone) => set({ customerPhone }),
  setProvider: (provider) => set({ provider }),
  setChargeResult: (transactionId, reference, requiresOtp, displayText = null) =>
    set({ transactionId, reference, requiresOtp, displayText }),
  setFailureReason: (failureReason) => set({ failureReason }),
  setCustomerName: (customerName) => set({ customerName }),
  prepareRetryDraft: ({ amount, customerPhone, provider, customerName = null }) =>
    set({
      amount,
      customerPhone,
      provider,
      customerName,
      transactionId: null,
      reference: null,
      displayText: null,
      requiresOtp: false,
      failureReason: null,
    }),
  reset: () =>
    set({
      amount: "",
      customerPhone: "",
      provider: null,
      transactionId: null,
      reference: null,
      displayText: null,
      requiresOtp: false,
      failureReason: null,
      customerName: null,
    }),
}));
