import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Cashier, CreateCashierRequest, UpdateCashierRequest, ResetPasswordRequest } from "@/types/cashier";

export function useCashiers(businessId: string) {
  const qc = useQueryClient();

  const cashiers = useQuery({
    queryKey: ["cashiers", businessId],
    queryFn: () =>
      api.get<Cashier[]>(`/businesses/${businessId}/cashiers`).then((r) => r.data),
    enabled: !!businessId,
  });

  const createCashier = useMutation({
    mutationFn: (data: CreateCashierRequest) =>
      api.post<Cashier>(`/businesses/${businessId}/cashiers`, data).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cashiers", businessId] });
    },
  });

  const updateCashier = useMutation({
    mutationFn: ({ staffId, data }: { staffId: string; data: UpdateCashierRequest }) =>
      api
        .put<Cashier>(`/businesses/${businessId}/cashiers/${staffId}`, data)
        .then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cashiers", businessId] });
    },
  });

  const deleteCashier = useMutation({
    mutationFn: (staffId: string) =>
      api.delete(`/businesses/${businessId}/cashiers/${staffId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cashiers", businessId] });
    },
  });

  const resetPassword = useMutation({
    mutationFn: ({ staffId, data }: { staffId: string; data: ResetPasswordRequest }) =>
      api
        .put(`/businesses/${businessId}/cashiers/${staffId}/reset-password`, data),
  });

  return { cashiers, createCashier, updateCashier, deleteCashier, resetPassword };
}
