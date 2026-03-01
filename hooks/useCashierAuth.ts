import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import type { CashierLoginRequest, CashierLoginResponse } from "@/types/cashier";

export function useCashierLogin() {
  return useMutation({
    mutationFn: async (req: CashierLoginRequest) => {
      const { data } = await api.post<CashierLoginResponse>(
        "/auth/cashier/login",
        req,
      );

      // Inject raw tokens into Supabase client so auto-refresh + onAuthStateChange work
      const { error } = await supabase.auth.setSession({
        access_token: data.accessToken,
        refresh_token: data.refreshToken,
      });
      if (error) throw error;

      return data;
    },
  });
}
