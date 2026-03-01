import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Business, UpdateBusinessRequest } from "@/types/business";

export function useBusiness(id: string | null) {
  return useQuery({
    queryKey: ["businesses", id],
    queryFn: () => api.get<Business>(`/businesses/${id}`).then((r) => r.data),
    enabled: !!id,
  });
}

export function useUpdateBusiness(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateBusinessRequest) =>
      api.put<Business>(`/businesses/${id}`, data).then((r) => r.data),
    onSuccess: (business) => {
      qc.setQueryData(["businesses", id], business);
      qc.invalidateQueries({ queryKey: ["businesses"] });
    },
  });
}
