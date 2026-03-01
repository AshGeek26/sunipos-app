import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { CashierProfile } from "@/types/cashier";

export function useCashierProfile() {
  return useQuery({
    queryKey: ["cashier", "me"],
    queryFn: () => api.get<CashierProfile>("/cashier/me").then((r) => r.data),
  });
}
