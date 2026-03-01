import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Business, CreateBusinessRequest } from "@/types/business";

export function useBusinesses() {
  return useQuery({
    queryKey: ["businesses"],
    queryFn: () => api.get<Business[]>("/businesses").then((r) => r.data),
  });
}

export function useCreateBusiness() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateBusinessRequest) =>
      api.post<Business>("/businesses", data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
}
