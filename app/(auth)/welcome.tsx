import { View, Text, Pressable } from "react-native";
import { router } from "expo-router";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function WelcomeScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View
      className="flex-1 items-center justify-between px-6 pb-12 pt-12"
      style={{ backgroundColor: colors.background }}
    >
      <View className="items-center">
        <View className="mb-4 h-20 w-20 items-center justify-center rounded-2xl bg-primary-500">
          <Text className="text-3xl font-bold text-white">S</Text>
        </View>
        <Text
          className="text-3xl font-bold"
          style={{ color: colors.text }}
        >
          SuniPOS
        </Text>
        <Text
          className="mt-2 text-center text-base"
          style={{ color: colors.textSecondary }}
        >
          Accept mobile money payments{"\n"}for your business
        </Text>
      </View>

      <View className="w-full gap-3">
        <Pressable
          className="items-center rounded-xl bg-primary-500 px-6 py-4"
          onPress={() => router.push("/(auth)/signup")}
        >
          <Text className="text-base font-semibold text-white">
            Get Started
          </Text>
        </Pressable>

        <Pressable
          className="items-center rounded-xl border border-primary-500 px-6 py-4"
          onPress={() => router.push("/(auth)/login")}
        >
          <Text className="text-base font-semibold text-primary-500">
            Log In
          </Text>
        </Pressable>

        <Pressable
          className="mt-2 items-center py-2"
          onPress={() => router.push("/(auth)/cashier-login")}
        >
          <Text
            className="text-sm"
            style={{ color: colors.textSecondary }}
          >
            Cashier? Log in here
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
