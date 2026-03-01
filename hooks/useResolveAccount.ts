import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

interface ResolveResult {
  accountName: string;
}

export function useResolveAccount(
  accountNumber: string,
  bankCode: string,
  enabled: boolean,
  basePath = "/businesses",
) {
  return useQuery({
    queryKey: ["resolve-account", bankCode, accountNumber],
    queryFn: () =>
      api
        .get<ResolveResult>(
          `${basePath}/resolve-account?accountNumber=${encodeURIComponent(accountNumber)}&bankCode=${encodeURIComponent(bankCode)}`,
        )
        .then((r) => r.data),
    enabled: enabled && bankCode.length > 0 && accountNumber.length >= 6,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
