import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction, TransactionStatus } from "@/types/transaction";

interface UseTransactionsParams {
  businessId: string;
  page?: number | undefined;
  limit?: number | undefined;
  period?: "today" | "week" | "month" | "all" | undefined;
  status?: TransactionStatus | undefined;
  staffId?: string | undefined;
  ownerOnly?: boolean | undefined;
}

export function useTransactions({
  businessId,
  page = 1,
  limit = 20,
  period = "all",
  status,
  staffId,
  ownerOnly,
}: UseTransactionsParams) {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));
  params.set("period", period);
  if (status) params.set("status", status);
  if (staffId) params.set("staffId", staffId);
  if (ownerOnly) params.set("ownerOnly", "true");

  return useQuery({
    queryKey: ["transactions", businessId, { page, limit, period, status, staffId, ownerOnly }],
    queryFn: () =>
      api.getPaginated<Transaction>(
        `/businesses/${businessId}/transactions?${params}`,
      ),
    enabled: !!businessId,
  });
}
