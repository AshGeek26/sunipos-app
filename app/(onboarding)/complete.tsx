import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { CheckCircle } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useOnboardingStore } from "@/stores/onboarding.store";

export default function CompleteScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);

  const handleStart = () => {
    useOnboardingStore.getState().reset();
    router.replace("/(owner)/(tabs)");
  };

  return (
    <View
      className="flex-1 items-center justify-center px-6"
      style={{ backgroundColor: colors.background }}
    >
      <CheckCircle size={80} color={colors.success} />

      <Text
        className="mt-6 text-2xl font-bold"
        style={{ color: colors.text }}
      >
        You're All Set!
      </Text>

      <Text
        className="mt-2 text-center text-sm"
        style={{ color: colors.textSecondary }}
      >
        Your business is ready to accept{"\n"}mobile money payments
      </Text>

      <Pressable
        className="mt-8 w-full items-center rounded-xl px-6 py-4"
        style={{ backgroundColor: colors.primary }}
        onPress={handleStart}
      >
        <Text className="text-base font-semibold text-white">
          Go to Dashboard
        </Text>
      </Pressable>
    </View>
  );
}
