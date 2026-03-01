import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Keyboard,
  Platform,
  ActivityIndicator,
  Modal,
} from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { Camera, Calendar, User, RefreshCw } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import DateTimePicker from "@react-native-community/datetimepicker";
import StepIndicator from "@/components/StepIndicator";
import GhanaCardInput from "@/components/GhanaCardInput";
import { useOwnerProfile, useUpdateOwnerProfile, useVerifyIdentity } from "@/hooks/useOwnerProfile";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { isValidGhanaCard } from "@/lib/validation";

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export default function IdentityScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const store = useOnboardingStore();
  const { data: owner } = useOwnerProfile();
  const updateProfile = useUpdateOwnerProfile();
  const verify = useVerifyIdentity();
  const [selfieUri, setSelfieUri] = useState<string | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const dobDate = store.dob ? new Date(store.dob) : undefined;

  const isValid =
    isValidGhanaCard(store.ghanaCardNumber) &&
    store.firstName.trim().length >= 1 &&
    store.lastName.trim().length >= 1 &&
    store.dob.length === 10;

  const isPending = updateProfile.isPending || verify.isPending;

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      store.setField("dob", formatDate(selectedDate));
    }
  };

  const handleTakeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Toast.show({ type: "error", text1: "Camera permission required" });
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      setSelfieUri(result.assets[0].uri);
    }
  };

  const handleVerify = async () => {
    try {
      // Update the owner profile with name derived from card + phone
      const phone = store.phone.trim() || owner?.phone || undefined;
      await updateProfile.mutateAsync({
        fullName: `${store.firstName.trim()} ${store.lastName.trim()}`,
        ...(phone ? { phone } : {}),
      });

      // Then verify identity
      verify.mutate(
        {
          ghanaCardNumber: store.ghanaCardNumber,
          firstName: store.firstName.trim(),
          lastName: store.lastName.trim(),
          dob: store.dob,
        },
        {
          onSuccess: (result) => {
            router.push({
              pathname: "/(onboarding)/identity-status",
              params: {
                verified: String(result.verified),
                resultText: result.resultText,
              },
            });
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
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Failed",
        text2: err.message,
      });
    }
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
          else router.replace("/(onboarding)/business-details");
        }} />

        <StepIndicator currentStep={2} totalSteps={4} />

        <Text className="mb-2 text-2xl font-bold" style={{ color: colors.text }}>
          Identity Verification
        </Text>
        <Text className="mb-6 text-sm" style={{ color: colors.textSecondary }}>
          We need your details and Ghana Card to verify your identity
        </Text>

        <View className="gap-4">
          <GhanaCardInput
            value={store.ghanaCardNumber}
            onChangeText={(v) => store.setField("ghanaCardNumber", v)}
          />

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              First Name (as on card)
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
              value={store.firstName}
              onChangeText={(v) => store.setField("firstName", v)}
              placeholder="Kwame"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Last Name (as on card)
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
              value={store.lastName}
              onChangeText={(v) => store.setField("lastName", v)}
              placeholder="Mensah"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Date of Birth
            </Text>
            <Pressable
              className="rounded-xl border px-4 flex-row items-center"
              style={{
                height: 56,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
              onPress={() => { Keyboard.dismiss(); setShowDatePicker(true); }}
            >
              <Text
                className="flex-1"
                style={{
                  fontSize: 16,
                  color: store.dob ? colors.text : colors.textSecondary,
                }}
              >
                {store.dob || "Select date of birth"}
              </Text>
              <Calendar size={20} color={colors.textSecondary} />
            </Pressable>
          </View>

          {/* Date picker - iOS: modal, Android: inline */}
          {Platform.OS === "ios" && showDatePicker && (
            <Modal transparent animationType="slide">
              <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.4)" }}>
                <View
                  className="rounded-t-2xl px-4 pb-8 pt-4"
                  style={{ backgroundColor: colors.card }}
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Pressable onPress={() => setShowDatePicker(false)}>
                      <Text className="text-base" style={{ color: colors.textSecondary }}>
                        Cancel
                      </Text>
                    </Pressable>
                    <Text className="text-base font-semibold" style={{ color: colors.text }}>
                      Date of Birth
                    </Text>
                    <Pressable onPress={() => setShowDatePicker(false)}>
                      <Text className="text-base font-semibold" style={{ color: colors.primary }}>
                        Done
                      </Text>
                    </Pressable>
                  </View>
                  <DateTimePicker
                    value={dobDate ?? new Date(2000, 0, 1)}
                    mode="date"
                    display="spinner"
                    maximumDate={new Date()}
                    minimumDate={new Date(1930, 0, 1)}
                    onChange={handleDateChange}
                    themeVariant={mode}
                  />
                </View>
              </View>
            </Modal>
          )}

          {Platform.OS === "android" && showDatePicker && (
            <DateTimePicker
              value={dobDate ?? new Date(2000, 0, 1)}
              mode="date"
              display="default"
              maximumDate={new Date()}
              minimumDate={new Date(1930, 0, 1)}
              onChange={handleDateChange}
            />
          )}

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Selfie Verification
            </Text>
            <View
              className="items-center rounded-xl py-6"
              style={{ backgroundColor: colors.card }}
            >
              <Pressable onPress={handleTakeSelfie} className="items-center">
                <View
                  className="items-center justify-center overflow-hidden rounded-full"
                  style={{
                    width: 120,
                    height: 120,
                    backgroundColor: selfieUri ? undefined : `${colors.textSecondary}20`,
                  }}
                >
                  {selfieUri ? (
                    <Image
                      source={{ uri: selfieUri }}
                      style={{ width: 120, height: 120 }}
                    />
                  ) : (
                    <User size={48} color={colors.textSecondary} />
                  )}
                </View>
                {/* Camera badge */}
                <View
                  className="absolute items-center justify-center rounded-full"
                  style={{
                    width: 36,
                    height: 36,
                    backgroundColor: colors.primary,
                    bottom: 24,
                    right: "50%",
                    marginRight: -60,
                  }}
                >
                  {selfieUri ? (
                    <RefreshCw size={16} color="#fff" />
                  ) : (
                    <Camera size={16} color="#fff" />
                  )}
                </View>
              </Pressable>
              <Text
                className="mt-3 text-sm"
                style={{ color: colors.textSecondary }}
              >
                {selfieUri ? "Tap to retake" : "Tap to take a selfie"}
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          className="mt-8 items-center rounded-xl px-6 py-4"
          style={{
            backgroundColor: isValid ? colors.primary : colors.border,
          }}
          onPress={handleVerify}
          disabled={!isValid || isPending}
        >
          {isPending ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-base font-semibold text-white">
              Verify Identity
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
