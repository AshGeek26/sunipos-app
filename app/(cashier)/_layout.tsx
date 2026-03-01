import { ActivityIndicator, View } from "react-native";
import { Stack, Redirect } from "expo-router";
import { useAuthStore } from "@/stores/auth.store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function CashierLayout() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const session = useAuthStore((s) => s.session);
  const appRole = useAuthStore((s) => s.appRole);

  if (!session || appRole !== "cashier") {
    return <Redirect href="/(auth)/welcome" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
