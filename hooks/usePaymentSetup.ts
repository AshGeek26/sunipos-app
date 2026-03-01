import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Business, PaymentSetupRequest, UpdateSettingsRequest } from "@/types/business";

export function usePaymentSetup(businessId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: PaymentSetupRequest) =>
      api
        .post<Business>(`/businesses/${businessId}/payment-setup`, data)
        .then((r) => r.data),
    onSuccess: (business) => {
      qc.setQueryData(["businesses", businessId], business);
      qc.setQueryData<Business[]>(["businesses"], (old) =>
        old ? old.map((b) => (b.id === businessId ? business : b)) : [business],
      );
    },
  });
}

export function useUpdateSettlement(businessId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateSettingsRequest) =>
      api
        .put<Business>(`/businesses/${businessId}/settings`, data)
        .then((r) => r.data),
    onSuccess: (business) => {
      qc.setQueryData(["businesses", businessId], business);
      qc.setQueryData<Business[]>(["businesses"], (old) =>
        old ? old.map((b) => (b.id === businessId ? business : b)) : [business],
      );
    },
  });
}
