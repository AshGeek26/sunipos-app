import "../global.css";
import { useEffect } from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Toast, { SuccessToast, ErrorToast, InfoToast, type BaseToastProps } from "react-native-toast-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/stores/auth.store";
import { useThemeStore } from "@/hooks/useThemeMode";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useBusinessStore } from "@/stores/business.store";
import OfflineBanner from "@/components/OfflineBanner";

const toastTextProps = {
  text1Style: { fontSize: 15, fontWeight: "600" as const },
  text2Style: { fontSize: 13 },
  text2NumberOfLines: 3,
  contentContainerStyle: { paddingVertical: 14 },
};

const toastConfig = {
  success: (props: BaseToastProps) => (
    <SuccessToast {...props} {...toastTextProps}
      style={{ borderLeftColor: "#69C779", borderLeftWidth: 5, height: "auto" as const, minHeight: 72 }} />
  ),
  error: (props: BaseToastProps) => (
    <ErrorToast {...props} {...toastTextProps}
      style={{ borderLeftColor: "#FE6301", borderLeftWidth: 5, height: "auto" as const, minHeight: 72 }} />
  ),
  info: (props: BaseToastProps) => (
    <InfoToast {...props} {...toastTextProps}
      style={{ borderLeftColor: "#87CEEB", borderLeftWidth: 5, height: "auto" as const, minHeight: 72 }} />
  ),
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 2,
    },
  },
});

export default function RootLayout() {
  const setSession = useAuthStore((s) => s.setSession);
  const setInitialized = useAuthStore((s) => s.setInitialized);
  const mode = useThemeStore((s) => s.mode);
  const isConnected = useNetworkStatus();

  useEffect(() => {
    // Load persisted theme and business
    useThemeStore.getState().loadPersisted();
    useBusinessStore.getState().loadPersistedId();

    // Listen for auth state changes
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [setSession, setInitialized]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <StatusBar style={mode === "dark" ? "light" : "dark"} />
        {!isConnected && <OfflineBanner />}
        <Stack screenOptions={{ headerShown: false }} />
        <Toast config={toastConfig} topOffset={60} />
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
