import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { ChargeRequest, ChargeResult, SubmitOtpRequest, Transaction } from "@/types/transaction";

type Role = "owner" | "cashier";

function getChargePath(role: Role, businessId?: string | undefined) {
  if (role === "cashier") return "/cashier/transactions/charge";
  return `/businesses/${businessId}/transactions/charge`;
}

function getVerifyPath(role: Role, businessId?: string | undefined, txnId?: string | undefined) {
  if (role === "cashier") return `/cashier/transactions/${txnId}/verify`;
  return `/businesses/${businessId}/transactions/${txnId}/verify`;
}

function getSubmitOtpPath(role: Role, businessId?: string | undefined, txnId?: string | undefined) {
  if (role === "cashier") return `/cashier/transactions/${txnId}/submit-otp`;
  return `/businesses/${businessId}/transactions/${txnId}/submit-otp`;
}

export function useCharge(role: Role, businessId?: string | undefined) {
  const qc = useQueryClient();

  const charge = useMutation({
    mutationFn: (data: ChargeRequest) =>
      api
        .post<ChargeResult>(getChargePath(role, businessId), data)
        .then((r) => r.data),
  });

  const verify = useMutation({
    mutationFn: (txnId: string) =>
      api
        .post<Transaction>(getVerifyPath(role, businessId, txnId), {})
        .then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["transactions"] });
      qc.invalidateQueries({ queryKey: ["transactionSummary"] });
      qc.invalidateQueries({ queryKey: ["cashierTransactions"] });
      qc.invalidateQueries({ queryKey: ["cashierSummary"] });
    },
  });

  const submitOtp = useMutation({
    mutationFn: ({ txnId, otp }: SubmitOtpRequest) =>
      api
        .post<ChargeResult>(getSubmitOtpPath(role, businessId, txnId), { otp })
        .then((r) => r.data),
  });

  return { charge, verify, submitOtp };
}
