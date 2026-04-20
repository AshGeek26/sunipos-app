const readEnv = (value: string | undefined, fallback = "") => value?.trim() || fallback;

export const API_BASE_URL = readEnv(
  process.env.EXPO_PUBLIC_API_URL,
  "http://localhost:3000/api/v1",
);

export const SUPABASE_URL = readEnv(process.env.EXPO_PUBLIC_SUPABASE_URL);

export const SUPABASE_ANON_KEY = readEnv(process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY);
