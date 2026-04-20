import { API_BASE_URL } from "@/constants/api";
import { supabase } from "./supabase";
import { ApiError } from "./errors";
import type { ApiResponse, PaginatedResponse } from "@/types/api";

const TIMEOUT_MS = 15_000;

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const requestUrl = `${API_BASE_URL}${path}`;
  const { data: { session } } = await supabase.auth.getSession();
  const token = session?.access_token ?? null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const res = await fetch(requestUrl, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });

    const body = await res.json();

    if (!res.ok) {
      const err = body.error ?? { code: "UNKNOWN", message: "Request failed" };
      throw new ApiError(err.message, err.code, res.status, err.details);
    }

    return body as T;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (e instanceof DOMException && e.name === "AbortError") {
      throw new ApiError("Request timed out", "TIMEOUT", 0);
    }
    console.error("[API network failure]", {
      url: requestUrl,
      method: options.method ?? "GET",
      message: e instanceof Error ? e.message : "Network error",
    });
    throw new ApiError(
      e instanceof Error ? e.message : "Network error",
      "NETWORK_ERROR",
      0,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export const api = {
  get: <T>(path: string) => request<ApiResponse<T>>(path),

  getPaginated: <T>(path: string) => request<PaginatedResponse<T>>(path),

  post: <T>(path: string, data?: unknown) =>
    request<ApiResponse<T>>(path, {
      method: "POST",
      ...(data ? { body: JSON.stringify(data) } : {}),
    }),

  put: <T>(path: string, data: unknown) =>
    request<ApiResponse<T>>(path, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: <T>(path: string) =>
    request<ApiResponse<T>>(path, { method: "DELETE" }),
};
