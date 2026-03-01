import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  FlatList,
} from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { Plus, User, Eye, EyeOff } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import StepIndicator from "@/components/StepIndicator";
import { useBusinesses } from "@/hooks/useBusinesses";
import { useCashiers } from "@/hooks/useCashiers";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function AddCashiersScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { data: businesses } = useBusinesses();
  const business = businesses?.[0];
  const { cashiers, createCashier } = useCashiers(business?.id ?? "");

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValid = username.trim().length >= 3 && password.length >= 8;

  const handleAdd = () => {
    if (!business) return;
    createCashier.mutate(
      { username: username.trim(), password },
      {
        onSuccess: () => {
          setUsername("");
          setPassword("");
          Toast.show({ type: "success", text1: "Cashier added" });
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Failed to add cashier",
            text2: err.message,
          });
        },
      },
    );
  };

  const handleFinish = () => {
    router.push("/(onboarding)/complete");
  };

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ backgroundColor: colors.background }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-6 pb-8 pt-4"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <BackButton label="Back" onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace("/(onboarding)/payment-setup");
        }} />

        <StepIndicator currentStep={4} totalSteps={4} />

        <Text className="mb-2 text-2xl font-bold" style={{ color: colors.text }}>
          Add Cashiers
        </Text>
        <Text className="mb-2 text-sm" style={{ color: colors.textSecondary }}>
          Optional — you can add cashiers later from Settings
        </Text>

        {business && (
          <View
            className="mb-6 rounded-xl px-4 py-3"
            style={{ backgroundColor: colors.card }}
          >
            <Text className="text-xs" style={{ color: colors.textSecondary }}>
              Your cashiers log in with this code:
            </Text>
            <Text
              className="mt-1 text-2xl font-bold tracking-widest"
              style={{ color: colors.accent }}
            >
              {business.businessCode}
            </Text>
          </View>
        )}

        <View className="gap-4">
          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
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
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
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

          <Pressable
            className="flex-row items-center justify-center gap-2 rounded-xl border py-3"
            style={{
              borderColor: isValid ? colors.primary : colors.border,
            }}
            onPress={handleAdd}
            disabled={!isValid || createCashier.isPending}
          >
            {createCashier.isPending ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <>
                <Plus size={18} color={colors.primary} />
                <Text
                  className="text-sm font-semibold"
                  style={{ color: colors.primary }}
                >
                  Add Cashier
                </Text>
              </>
            )}
          </Pressable>
        </View>

        {cashiers.data && cashiers.data.length > 0 && (
          <View className="mt-6">
            <Text
              className="mb-2 text-sm font-medium"
              style={{ color: colors.textSecondary }}
            >
              Added Cashiers
            </Text>
            {cashiers.data.map((c) => (
              <View
                key={c.id}
                className="mb-2 flex-row items-center gap-3 rounded-xl px-4 py-3"
                style={{ backgroundColor: colors.card }}
              >
                <User size={18} color={colors.textSecondary} />
                <Text className="text-sm font-medium" style={{ color: colors.text }}>
                  {c.username}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View className="mt-8 gap-3">
          <Pressable
            className="items-center rounded-xl px-6 py-4"
            style={{ backgroundColor: colors.primary }}
            onPress={handleFinish}
          >
            <Text className="text-base font-semibold text-white">
              {cashiers.data && cashiers.data.length > 0 ? "Continue" : "Skip for Now"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
