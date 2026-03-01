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
import { useSignUp } from "@/hooks/useAuth";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { isValidEmail } from "@/lib/validation";

export default function SignupScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const signUp = useSignUp();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const isValid = isValidEmail(email) && password.length >= 8;

  const handleSignup = () => {
    signUp.mutate(
      { email: email.trim(), password },
      {
        onSuccess: () => {
          router.replace({
            pathname: "/(auth)/verify-email",
            params: { email: email.trim() },
          });
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Sign Up Failed",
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
          Create Account
        </Text>
        <Text className="mb-8 text-sm" style={{ color: colors.textSecondary }}>
          Start accepting mobile money payments
        </Text>

        <View className="gap-4">
          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Email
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
              value={email}
              onChangeText={setEmail}
              placeholder="kwame@example.com"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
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
        </View>

        <Pressable
          className="mt-8 items-center rounded-xl px-6 py-4"
          style={{
            backgroundColor: isValid ? colors.primary : colors.border,
          }}
          onPress={handleSignup}
          disabled={!isValid || signUp.isPending}
        >
          {signUp.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              Create Account
            </Text>
          )}
        </Pressable>

        <Pressable
          className="mt-4 items-center py-2"
          onPress={() => router.replace("/(auth)/login")}
        >
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            Already have an account?{" "}
            <Text style={{ color: colors.primary }} className="font-semibold">
              Log In
            </Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
