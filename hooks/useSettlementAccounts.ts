import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { SettlementAccount } from "@/types/business";

export function useSettlementAccounts() {
  return useQuery({
    queryKey: ["settlementAccounts"],
    queryFn: () =>
      api
        .get<SettlementAccount[]>("/businesses/settlement-accounts")
        .then((r) => r.data),
  });
}
