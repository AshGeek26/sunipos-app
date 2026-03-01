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
} from "react-native";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { LogOut, MapPin, ChevronDown } from "lucide-react-native";
import * as Location from "expo-location";
import StepIndicator from "@/components/StepIndicator";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { useAuthStore } from "@/stores/auth.store";
import { useBusinessStore } from "@/stores/business.store";
import { useSignOut } from "@/hooks/useAuth";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { BUSINESS_CATEGORIES } from "@/constants/categories";
import { isValidPhone } from "@/lib/validation";

export default function BusinessDetailsScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const store = useOnboardingStore();
  const signOut = useSignOut();

  const [showCategories, setShowCategories] = useState(false);
  const [locating, setLocating] = useState(false);

  const isValid =
    isValidPhone(store.phone) &&
    store.businessName.trim().length >= 2 &&
    store.businessCategory.length > 0;

  const handleGetLocation = async () => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Toast.show({ type: "error", text1: "Location permission denied" });
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      store.setField("businessLocationLat", loc.coords.latitude);
      store.setField("businessLocationLng", loc.coords.longitude);

      const [address] = await Location.reverseGeocodeAsync(loc.coords);
      if (address) {
        const parts = [address.street, address.city, address.region].filter(Boolean);
        store.setField("businessLocationAddress", parts.join(", "));
      }
    } catch {
      Toast.show({ type: "error", text1: "Could not get location" });
    } finally {
      setLocating(false);
    }
  };

  const handleNext = () => {
    router.push("/(onboarding)/identity");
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
        <StepIndicator currentStep={1} totalSteps={4} />

        <Text className="mb-2 text-2xl font-bold" style={{ color: colors.text }}>
          Your Details
        </Text>
        <Text className="mb-6 text-sm" style={{ color: colors.textSecondary }}>
          Tell us about you and your business
        </Text>

        <View className="gap-4">
          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Phone Number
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
              value={store.phone}
              onChangeText={(v) => store.setField("phone", v)}
              placeholder="024 123 4567"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              maxLength={10}
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Business Name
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
              value={store.businessName}
              onChangeText={(v) => store.setField("businessName", v)}
              placeholder="My Shop"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Business Category
            </Text>
            <Pressable
              className="rounded-xl border px-4 flex-row items-center"
              style={{
                height: 56,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}
              onPress={() => { Keyboard.dismiss(); setShowCategories(!showCategories); }}
            >
              <Text
                className="flex-1"
                style={{
                  fontSize: 16,
                  color: store.businessCategory
                    ? colors.text
                    : colors.textSecondary,
                }}
              >
                {store.businessCategory || "Select category"}
              </Text>
              <ChevronDown size={20} color={colors.textSecondary} />
            </Pressable>
            {showCategories && (
              <View
                className="mt-2 rounded-xl border"
                style={{
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                }}
              >
                {BUSINESS_CATEGORIES.map((cat) => (
                  <Pressable
                    key={cat}
                    className="border-b px-4 py-3"
                    style={{ borderColor: colors.border }}
                    onPress={() => {
                      store.setField("businessCategory", cat);
                      setShowCategories(false);
                    }}
                  >
                    <Text
                      className="text-sm"
                      style={{
                        color:
                          store.businessCategory === cat
                            ? colors.primary
                            : colors.text,
                      }}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View>
            <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
              Business Location (optional)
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
              value={store.businessLocationAddress}
              onChangeText={(v) => store.setField("businessLocationAddress", v)}
              placeholder="Enter address or use button below"
              placeholderTextColor={colors.textSecondary}
            />
            <Pressable
              className="mt-2 flex-row items-center justify-center gap-2 rounded-xl border py-3"
              style={{
                borderColor: colors.primary,
              }}
              onPress={handleGetLocation}
              disabled={locating}
            >
              {locating ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <MapPin size={18} color={colors.primary} />
              )}
              <Text className="text-sm font-medium" style={{ color: colors.primary }}>
                Use current location
              </Text>
            </Pressable>
          </View>
        </View>

        <Pressable
          className="mt-8 items-center rounded-xl px-6 py-4"
          style={{
            backgroundColor: isValid ? colors.primary : colors.border,
          }}
          onPress={handleNext}
          disabled={!isValid}
        >
          <Text className="text-base font-semibold text-white">
            Continue
          </Text>
        </Pressable>

        <Pressable
          className="mt-6 flex-row items-center justify-center gap-2 py-2"
          onPress={() => signOut.mutate(undefined, {
            onSuccess: () => {
              useOnboardingStore.getState().reset();
              useAuthStore.getState().reset();
              useBusinessStore.getState().reset();
              router.replace("/(auth)/welcome");
            },
          })}
        >
          <LogOut size={16} color={colors.textSecondary} />
          <Text className="text-sm" style={{ color: colors.textSecondary }}>
            Sign out
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
