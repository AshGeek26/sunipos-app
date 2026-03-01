import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { Eye, EyeOff } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import { useCashierLogin } from "@/hooks/useCashierAuth";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function CashierLoginScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const login = useCashierLogin();

  const [businessCode, setBusinessCode] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValid =
    businessCode.trim().length === 6 &&
    username.trim().length >= 3 &&
    password.length >= 8;

  const handleLogin = () => {
    login.mutate(
      {
        businessCode: businessCode.trim().toUpperCase(),
        username: username.trim(),
        password,
      },
      {
        onSuccess: () => {
          router.replace("/");
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Login Failed",
            text2: err.message,
          });
        },
      },
    );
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
        <BackButton />

        <Text className="mb-2 text-2xl font-bold" style={{ color: colors.text }}>
          Cashier Login
        </Text>
        <Text className="mb-8 text-sm" style={{ color: colors.textSecondary }}>
          Ask your business owner for the business code
        </Text>

        <View className="gap-4">
          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Business Code
            </Text>
            <TextInput
              className="rounded-xl border px-4 text-center font-bold tracking-widest"
              style={{
                height: 56,
                fontSize: 20,
                borderColor: colors.border,
                color: colors.text,
                backgroundColor: colors.card,
              }}
              value={businessCode}
              onChangeText={(t) => setBusinessCode(t.toUpperCase())}
              placeholder="ABC123"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="characters"
              maxLength={6}
            />
          </View>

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
              placeholder="Your username"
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
                placeholder="Enter your password"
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
          onPress={handleLogin}
          disabled={!isValid || login.isPending}
        >
          {login.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">Log In</Text>
          )}
        </Pressable>

        <Pressable
          className="mt-4 items-center py-2"
          onPress={() => router.back()}
        >
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            Business owner?{" "}
            <Text style={{ color: colors.primary }} className="font-semibold">
              Go back
            </Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
