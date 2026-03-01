import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Owner, UpdateOwnerProfileRequest } from "@/types/owner";

export function useOwnerProfile() {
  return useQuery({
    queryKey: ["owner", "me"],
    queryFn: () => api.get<Owner>("/owner/me").then((r) => r.data),
  });
}

export function useUpdateOwnerProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateOwnerProfileRequest) =>
      api.put<Owner>("/owner/me", data).then((r) => r.data),
    onSuccess: (owner) => {
      qc.setQueryData(["owner", "me"], owner);
    },
  });
}

export function useVerifyIdentity() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      ghanaCardNumber: string;
      firstName: string;
      lastName: string;
      dob: string;
    }) =>
      api
        .post<{ verified: boolean; resultCode: string; resultText: string; owner: Owner }>(
          "/owner/verify-identity",
          data,
        )
        .then((r) => r.data),
    onSuccess: (result) => {
      qc.setQueryData(["owner", "me"], result.owner);
    },
  });
}
