import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction, TransactionStatus } from "@/types/transaction";

interface Params {
  page?: number | undefined;
  limit?: number | undefined;
  period?: "today" | "week" | "month" | "all" | undefined;
  status?: TransactionStatus | undefined;
}

export function useCashierTransactions({
  page = 1,
  limit = 20,
  period = "all",
  status,
}: Params = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("period", period);
  if (status) params.set("status", status);

  return useQuery({
    queryKey: ["cashierTransactions", { page, limit, period, status }],
    queryFn: () =>
      api.getPaginated<Transaction>(`/cashier/transactions?${params}`),
  });
}
