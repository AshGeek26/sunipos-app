import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { TransactionSummary } from "@/types/transaction";

type Period = "today" | "week" | "month" | "all";

interface Params {
  businessId: string;
  period?: Period | undefined;
  staffId?: string | undefined;
  ownerOnly?: boolean | undefined;
}

export function useTransactionSummary({
  businessId,
  period = "today",
  staffId,
  ownerOnly,
}: Params) {
  const params = new URLSearchParams();
  params.set("period", period);
  if (staffId) params.set("staffId", staffId);
  if (ownerOnly) params.set("ownerOnly", "true");

  return useQuery({
    queryKey: ["transactionSummary", businessId, { period, staffId, ownerOnly }],
    queryFn: () =>
      api
        .get<TransactionSummary>(
          `/businesses/${businessId}/transactions/summary?${params}`,
        )
        .then((r) => r.data),
    enabled: !!businessId,
  });
}
