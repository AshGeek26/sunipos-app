import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle, XCircle } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { useCreateBusiness } from "@/hooks/useBusinesses";
import { useBusinessStore } from "@/stores/business.store";
import Toast from "react-native-toast-message";
import { useState } from "react";
import type { Business } from "@/types/business";

export default function IdentityStatusScreen() {
  const { verified, resultText } = useLocalSearchParams<{
    verified: string;
    resultText: string;
  }>();
  const mode = useThemeMode();
  const colors = getColors(mode);
  const store = useOnboardingStore();
  const createBusiness = useCreateBusiness();
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);

  const isVerified = verified === "true";

  const handleContinue = async () => {
    if (!isVerified) {
      router.back();
      return;
    }

    // Identity is verified — now create the business
    setCreating(true);
    try {
      const business = await createBusiness.mutateAsync({
        businessName: store.businessName.trim(),
        businessCategory: store.businessCategory,
        businessLocationLat: store.businessLocationLat ?? undefined,
        businessLocationLng: store.businessLocationLng ?? undefined,
        businessLocationAddress: store.businessLocationAddress || undefined,
      });

      // Immediately seed the cache so payment-setup has the business
      qc.setQueryData<Business[]>(["businesses"], [business]);
      useBusinessStore.getState().setActiveBusinessId(business.id);

      router.push("/(onboarding)/payment-setup");
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Failed to create business",
        text2: err.message,
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <View
      className="flex-1 items-center justify-center px-6"
      style={{ backgroundColor: colors.background }}
    >
      {isVerified ? (
        <CheckCircle size={80} color={colors.success} />
      ) : (
        <XCircle size={80} color={colors.danger} />
      )}

      <Text
        className="mt-6 text-2xl font-bold"
        style={{ color: colors.text }}
      >
        {isVerified ? "Identity Verified" : "Verification Failed"}
      </Text>

      <Text
        className="mt-2 text-center text-sm"
        style={{ color: colors.textSecondary }}
      >
        {resultText || (isVerified
          ? "Your identity has been verified successfully."
          : "We couldn't verify your identity. Please try again.")}
      </Text>

      <Pressable
        className="mt-8 w-full items-center rounded-xl px-6 py-4"
        style={{ backgroundColor: colors.primary }}
        onPress={handleContinue}
        disabled={creating}
      >
        {creating ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-base font-semibold text-white">
            {isVerified ? "Continue" : "Try Again"}
          </Text>
        )}
      </Pressable>
    </View>
  );
}
