import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { TransactionSummary } from "@/types/transaction";

type Period = "today" | "week" | "month" | "all";

export function useCashierSummary(period: Period = "today") {
  return useQuery({
    queryKey: ["cashierSummary", period],
    queryFn: () =>
      api
        .get<TransactionSummary>(`/cashier/transactions/summary?period=${period}`)
        .then((r) => r.data),
  });
}
