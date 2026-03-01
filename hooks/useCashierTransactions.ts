import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction, TransactionStatus } from "@/types/transaction";

interface Params {
  page?: number | undefined;
  limit?: number | undefined;
  status?: TransactionStatus | undefined;
}

export function useCashierTransactions({
  page = 1,
  limit = 20,
  status,
}: Params = {}) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  if (status) params.set("status", status);

  return useQuery({
    queryKey: ["cashierTransactions", { page, limit, status }],
    queryFn: () =>
      api.getPaginated<Transaction>(`/cashier/transactions?${params}`),
  });
}
