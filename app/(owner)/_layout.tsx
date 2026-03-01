import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack, Redirect, router } from "expo-router";
import { useAuthStore } from "@/stores/auth.store";
import { useOwnerProfile } from "@/hooks/useOwnerProfile";
import { useBusinesses } from "@/hooks/useBusinesses";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function OwnerLayout() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const session = useAuthStore((s) => s.session);
  const appRole = useAuthStore((s) => s.appRole);

  const { data: owner, isLoading: ownerLoading } = useOwnerProfile();
  const { data: businesses, isLoading: bizLoading } = useBusinesses();
  const { step } = useOnboarding(owner, businesses);

  // Guard: must be authenticated owner
  if (!session || appRole !== "owner") {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (ownerLoading || bizLoading) {
    return (
      <View
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  // Redirect to onboarding if not complete
  if (step !== "complete") {
    const routeMap = {
      profile: "/(onboarding)/business-details",
      identity: "/(onboarding)/identity",
      business: "/(onboarding)/business-details",
      payment: "/(onboarding)/payment-setup",
      cashiers: "/(onboarding)/add-cashiers",
    } as const;
    return <Redirect href={routeMap[step as keyof typeof routeMap]} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}
