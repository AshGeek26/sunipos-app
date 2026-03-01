import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { CircleCheck, Copy } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function CashierCreatedScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { username, password } = useLocalSearchParams<{
    username: string;
    password: string;
  }>();

  const copyToClipboard = async (label: string, value: string) => {
    await Clipboard.setStringAsync(value);
    Toast.show({ type: "success", text1: `${label} copied` });
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <View className="flex-1 items-center justify-center px-5">
        <CircleCheck size={56} color={colors.success} />

        <Text
          className="mt-4 text-2xl font-bold"
          style={{ color: colors.text }}
        >
          Cashier Created!
        </Text>

        <View
          className="mt-6 w-full rounded-2xl p-5"
          style={{ backgroundColor: colors.card }}
        >
          <View className="mb-4">
            <Text
              className="mb-1 text-xs font-medium uppercase"
              style={{ color: colors.textSecondary }}
            >
              Username
            </Text>
            <View className="flex-row items-center justify-between">
              <Text
                className="text-base font-semibold"
                style={{ color: colors.text }}
              >
                {username}
              </Text>
              <Pressable
                className="p-1"
                onPress={() => copyToClipboard("Username", username ?? "")}
              >
                <Copy size={16} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>

          <View>
            <Text
              className="mb-1 text-xs font-medium uppercase"
              style={{ color: colors.textSecondary }}
            >
              Password
            </Text>
            <View className="flex-row items-center justify-between">
              <Text
                className="text-base font-semibold"
                style={{ color: colors.text }}
              >
                {password}
              </Text>
              <Pressable
                className="p-1"
                onPress={() => copyToClipboard("Password", password ?? "")}
              >
                <Copy size={16} color={colors.textSecondary} />
              </Pressable>
            </View>
          </View>
        </View>

        <Text
          className="mt-4 text-center text-xs"
          style={{ color: colors.danger }}
        >
          Save this password — you won't be able to see it again
        </Text>

        <Pressable
          className="mt-8 w-full items-center rounded-xl py-4"
          style={{ backgroundColor: colors.primary }}
          onPress={() => router.replace("/(owner)/cashier-management/")}
        >
          <Text className="text-base font-semibold text-white">Done</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
