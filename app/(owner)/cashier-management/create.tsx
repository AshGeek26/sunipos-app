import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { Eye, EyeOff } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCashiers } from "@/hooks/useCashiers";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function CreateCashierScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusinessId } = useBusinessSwitcher();
  const { createCashier } = useCashiers(activeBusinessId ?? "");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValid = username.trim().length >= 3 && password.length >= 8;

  const handleCreate = () => {
    createCashier.mutate(
      { username: username.trim(), password },
      {
        onSuccess: () => {
          router.replace({
            pathname: "/(owner)/cashier-management/created",
            params: { username: username.trim(), password },
          });
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Failed",
            text2: err.message,
          });
        },
      },
    );
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex-1 px-5 pt-4">
          <BackButton />

          <Text
            className="mb-6 text-xl font-bold"
            style={{ color: colors.text }}
          >
            Add Cashier
          </Text>

          <View className="gap-4">
            <View>
              <Text
                className="mb-1 text-sm font-medium"
                style={{ color: colors.text }}
              >
                Username
              </Text>
              <TextInput
                className="rounded-xl border px-4"
                style={{
                  height: 56,
                  fontSize: 16,
                  borderColor: colors.border,
                  color: colors.text,
                  backgroundColor: colors.card,
                }}
                value={username}
                onChangeText={setUsername}
                placeholder="cashier_name"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <Text
                className="mt-1 text-xs"
                style={{ color: colors.textSecondary }}
              >
                3-30 characters, letters, numbers, underscores
              </Text>
            </View>

            <View>
              <Text
                className="mb-1 text-sm font-medium"
                style={{ color: colors.text }}
              >
                Password
              </Text>
              <View className="relative">
                <TextInput
                  className="rounded-xl border px-4 pr-12"
                  style={{
                    height: 56,
                    fontSize: 16,
                    borderColor: colors.border,
                    color: colors.text,
                    backgroundColor: colors.card,
                  }}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Min. 8 characters"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showPassword}
                />
                <Pressable
                  className="absolute right-4 top-0 bottom-0 justify-center"
                  onPress={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={20} color={colors.textSecondary} />
                  ) : (
                    <Eye size={20} color={colors.textSecondary} />
                  )}
                </Pressable>
              </View>
            </View>
          </View>

          <Pressable
            className="mt-8 items-center rounded-xl px-6 py-4"
            style={{
              backgroundColor: isValid ? colors.primary : colors.border,
            }}
            onPress={handleCreate}
            disabled={!isValid || createCashier.isPending}
          >
            {createCashier.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-base font-semibold text-white">
                Create Cashier
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
