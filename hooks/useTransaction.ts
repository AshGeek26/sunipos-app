import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction } from "@/types/transaction";

export function useTransaction(businessId: string, txnId: string) {
  return useQuery({
    queryKey: ["transaction", businessId, txnId],
    queryFn: () =>
      api
        .get<Transaction>(`/businesses/${businessId}/transactions/${txnId}`)
        .then((r) => r.data),
    enabled: !!businessId && !!txnId,
  });
}
