import { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import { Mail } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import { useVerifyOtp } from "@/hooks/useAuth";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

const OTP_LENGTH = 6;

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const mode = useThemeMode();
  const colors = getColors(mode);
  const verifyOtp = useVerifyOtp();

  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const code = digits.join("");
  const isValid = code.length === OTP_LENGTH;

  const handleChange = useCallback(
    (text: string, index: number) => {
      const newDigits = [...digits];
      // Handle paste of full code
      if (text.length === OTP_LENGTH) {
        const chars = text.split("").slice(0, OTP_LENGTH);
        setDigits(chars);
        inputRefs.current[OTP_LENGTH - 1]?.focus();
        return;
      }
      newDigits[index] = text.slice(-1);
      setDigits(newDigits);
      if (text && index < OTP_LENGTH - 1) {
        inputRefs.current[index + 1]?.focus();
      }
    },
    [digits],
  );

  const handleKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === "Backspace" && !digits[index] && index > 0) {
        const newDigits = [...digits];
        newDigits[index - 1] = "";
        setDigits(newDigits);
        inputRefs.current[index - 1]?.focus();
      }
    },
    [digits],
  );

  const handleVerify = () => {
    if (!email) return;
    verifyOtp.mutate(
      { email, token: code },
      {
        onSuccess: () => {
          router.replace("/");
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Verification Failed",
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
      <View className="flex-1 px-6 pt-4">
        <BackButton />

        <View className="mb-6 items-center">
          <View
            className="mb-4 h-16 w-16 items-center justify-center rounded-full"
            style={{ backgroundColor: colors.card }}
          >
            <Mail size={28} color={colors.primary} />
          </View>
          <Text className="text-2xl font-bold" style={{ color: colors.text }}>
            Check your email
          </Text>
          <Text
            className="mt-2 text-center text-sm"
            style={{ color: colors.textSecondary }}
          >
            We sent a 6-digit code to{"\n"}
            <Text className="font-medium" style={{ color: colors.text }}>
              {email}
            </Text>
          </Text>
        </View>

        <View className="flex-row justify-center gap-3">
          {digits.map((digit, i) => (
            <TextInput
              key={i}
              ref={(ref) => {
                inputRefs.current[i] = ref;
              }}
              className="h-14 w-12 rounded-xl border text-center text-xl font-bold"
              style={{
                borderColor: digit ? colors.primary : colors.border,
                color: colors.text,
                backgroundColor: colors.card,
              }}
              value={digit}
              onChangeText={(text) => handleChange(text, i)}
              onKeyPress={({ nativeEvent }) =>
                handleKeyPress(nativeEvent.key, i)
              }
              keyboardType="number-pad"
              maxLength={i === 0 ? OTP_LENGTH : 1}
              selectTextOnFocus
            />
          ))}
        </View>

        <Pressable
          className="mt-8 items-center rounded-xl px-6 py-4"
          style={{
            backgroundColor: isValid ? colors.primary : colors.border,
          }}
          onPress={handleVerify}
          disabled={!isValid || verifyOtp.isPending}
        >
          {verifyOtp.isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              Verify Email
            </Text>
          )}
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
