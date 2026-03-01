import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Redirect } from "expo-router";
import { useAuthStore } from "@/stores/auth.store";

export default function EntryRouter() {
  const initialized = useAuthStore((s) => s.initialized);
  const session = useAuthStore((s) => s.session);
  const appRole = useAuthStore((s) => s.appRole);

  if (!initialized) {
    return (
      <View className="flex-1 items-center justify-center bg-surface-dark">
        <ActivityIndicator size="large" color="#1B5E20" />
      </View>
    );
  }

  if (!session) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (appRole === "cashier") {
    return <Redirect href="/(cashier)/(tabs)" />;
  }

  // Owner — redirect to owner tabs (onboarding is checked inside the owner layout)
  return <Redirect href="/(owner)/(tabs)" />;
}
