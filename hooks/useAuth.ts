import { useMutation } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export function useSignUp() {
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
      // Confirmed user re-signup: Supabase returns user with empty identities
      if (data.user && (!data.user.identities || data.user.identities.length === 0)) {
        throw new Error("An account with this email already exists. Please log in instead.");
      }
      // Unconfirmed user re-signup: Supabase returns user with created_at in the past
      if (data.user?.created_at) {
        const createdAt = new Date(data.user.created_at).getTime();
        const now = Date.now();
        // If account was created more than 30 seconds ago, it's a re-signup
        if (now - createdAt > 30_000) {
          throw new Error("An account with this email already exists. Check your email for the verification code, or log in instead.");
        }
      }
      return data;
    },
  });
}

export function useSignIn() {
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: async ({ email, token }: { email: string; token: string }) => {
      const { data, error } = await supabase.auth.verifyOtp({
        email,
        token,
        type: "signup",
      });
      if (error) throw error;
      return data;
    },
  });
}

export function useSignOut() {
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    },
  });
}
