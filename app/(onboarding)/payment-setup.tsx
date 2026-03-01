import { useState, useEffect } from "react";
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
import { ChevronDown, Smartphone, Building2 } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import StepIndicator from "@/components/StepIndicator";
import { usePaymentSetup } from "@/hooks/usePaymentSetup";
import { useBusinesses } from "@/hooks/useBusinesses";
import { useResolveAccount } from "@/hooks/useResolveAccount";
import { useOnboardingStore } from "@/stores/onboarding.store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { GHANA_BANKS } from "@/constants/banks";
import { PROVIDERS } from "@/constants/providers";
import { isValidPhone, detectProvider } from "@/lib/validation";

export default function PaymentSetupScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const store = useOnboardingStore();
  const { data: businesses } = useBusinesses();
  const business = businesses?.[0];
  const paymentSetup = usePaymentSetup(business?.id ?? "");
  const [showBanks, setShowBanks] = useState(false);

  const settlementType = store.settlementType;
  const selectedBank = GHANA_BANKS.find((b) => b.code === store.bankCode);

  // Auto-detect MoMo provider from phone prefix
  const detectedProvider = settlementType === "momo"
    ? detectProvider(store.accountNumber)
    : null;
  const detectedProviderInfo = detectedProvider
    ? PROVIDERS.find((p) => p.id === detectedProvider)
    : null;
  const momoBankCode = detectedProvider ? detectedProvider.toUpperCase() : "";

  // Sync detected provider to store.bankCode for MoMo
  useEffect(() => {
    if (settlementType === "momo") {
      store.setField("bankCode", momoBankCode);
    }
  }, [momoBankCode, settlementType]);

  const canResolveMomo =
    settlementType === "momo" &&
    momoBankCode.length > 0 &&
    isValidPhone(store.accountNumber);

  const canResolveBank =
    settlementType === "bank" &&
    selectedBank !== undefined &&
    store.accountNumber.trim().length >= 6;

  const resolve = useResolveAccount(
    store.accountNumber.trim(),
    settlementType === "momo" ? momoBankCode : store.bankCode,
    canResolveMomo || canResolveBank,
  );

  // Auto-fill account name when resolved
  useEffect(() => {
    if (resolve.data?.accountName) {
      store.setField("settlementBusinessName", resolve.data.accountName);
    }
  }, [resolve.data?.accountName]);

  const isMomoValid =
    settlementType === "momo" &&
    momoBankCode.length > 0 &&
    isValidPhone(store.accountNumber) &&
    store.settlementBusinessName.trim().length >= 2;

  const isBankValid =
    settlementType === "bank" &&
    selectedBank !== undefined &&
    store.accountNumber.trim().length >= 6 &&
    store.settlementBusinessName.trim().length >= 2;

  const isValid = isMomoValid || isBankValid;

  const handleSelectType = (type: "momo" | "bank") => {
    Keyboard.dismiss();
    store.setField("settlementType", type);
    store.setField("bankCode", "");
    store.setField("accountNumber", "");
    store.setField("settlementBusinessName", "");
  };

  const handleSetup = () => {
    if (!business) return;
    paymentSetup.mutate(
      {
        bankCode: store.bankCode,
        accountNumber: store.accountNumber.trim(),
        businessName: store.settlementBusinessName.trim(),
      },
      {
        onSuccess: () => {
          router.push("/(onboarding)/add-cashiers");
        },
        onError: (err) => {
          Toast.show({
            type: "error",
            text1: "Payment Setup Failed",
            text2: err.message,
          });
        },
      },
    );
  };

  // Clear resolved name when switching type
  useEffect(() => {
    store.setField("settlementBusinessName", "");
  }, [settlementType]);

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
          else router.replace("/(onboarding)/identity");
        }} />

        <StepIndicator currentStep={3} totalSteps={4} />

        <Text className="mb-2 text-2xl font-bold" style={{ color: colors.text }}>
          Payment Setup
        </Text>
        <Text className="mb-6 text-sm" style={{ color: colors.textSecondary }}>
          Where should we send your earnings?
        </Text>

        {/* Settlement type toggle */}
        <View className="mb-6 flex-row gap-3">
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border-2 py-4"
            style={{
              borderColor: settlementType === "momo" ? colors.primary : colors.border,
              backgroundColor: settlementType === "momo" ? `${colors.primary}10` : colors.card,
            }}
            onPress={() => handleSelectType("momo")}
          >
            <Smartphone size={20} color={settlementType === "momo" ? colors.primary : colors.textSecondary} />
            <Text
              className="text-sm font-semibold"
              style={{ color: settlementType === "momo" ? colors.primary : colors.text }}
            >
              Mobile Money
            </Text>
          </Pressable>
          <Pressable
            className="flex-1 flex-row items-center justify-center gap-2 rounded-xl border-2 py-4"
            style={{
              borderColor: settlementType === "bank" ? colors.primary : colors.border,
              backgroundColor: settlementType === "bank" ? `${colors.primary}10` : colors.card,
            }}
            onPress={() => handleSelectType("bank")}
          >
            <Building2 size={20} color={settlementType === "bank" ? colors.primary : colors.textSecondary} />
            <Text
              className="text-sm font-semibold"
              style={{ color: settlementType === "bank" ? colors.primary : colors.text }}
            >
              Bank Account
            </Text>
          </Pressable>
        </View>

        {/* Mobile Money fields */}
        {settlementType === "momo" && (
          <View className="gap-4">
            <View>
              <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
                MoMo Phone Number
              </Text>
              <View className="flex-row items-center rounded-xl border px-4" style={{
                height: 56,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}>
                <TextInput
                  className="flex-1"
                  style={{
                    height: 56,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  value={store.accountNumber}
                  onChangeText={(v) => store.setField("accountNumber", v)}
                  placeholder="024 123 4567"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="phone-pad"
                  maxLength={10}
                />
                {detectedProviderInfo && (
                  <View
                    className="rounded-full px-3 py-1"
                    style={{ backgroundColor: `${detectedProviderInfo.color}20` }}
                  >
                    <Text className="text-xs font-bold" style={{ color: detectedProviderInfo.color }}>
                      {detectedProviderInfo.name}
                    </Text>
                  </View>
                )}
              </View>
              {store.accountNumber.length >= 3 && !detectedProvider && (
                <Text className="mt-1 text-xs" style={{ color: "#ef4444" }}>
                  Unrecognized network prefix
                </Text>
              )}
            </View>

            <View>
              <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
                Name on Account
              </Text>
              <View className="flex-row items-center rounded-xl border px-4" style={{
                height: 56,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}>
                <TextInput
                  className="flex-1"
                  style={{
                    height: 56,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  value={store.settlementBusinessName}
                  onChangeText={(v) => store.setField("settlementBusinessName", v)}
                  placeholder={resolve.isFetching ? "Looking up name..." : "Account holder name"}
                  placeholderTextColor={colors.textSecondary}
                  editable={!resolve.isFetching}
                />
                {resolve.isFetching && <ActivityIndicator size="small" color={colors.primary} />}
              </View>
              {resolve.isError && (
                <Text className="mt-1 text-xs" style={{ color: "#ef4444" }}>
                  Could not resolve account name
                </Text>
              )}
            </View>
          </View>
        )}

        {/* Bank fields */}
        {settlementType === "bank" && (
          <View className="gap-4">
            <View>
              <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
                Bank
              </Text>
              <Pressable
                className="rounded-xl border px-4 flex-row items-center"
                style={{
                  height: 56,
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                }}
                onPress={() => { Keyboard.dismiss(); setShowBanks(!showBanks); }}
              >
                <Text
                  className="flex-1"
                  style={{
                    fontSize: 16,
                    color: selectedBank ? colors.text : colors.textSecondary,
                  }}
                >
                  {selectedBank?.name ?? "Select your bank"}
                </Text>
                <ChevronDown size={20} color={colors.textSecondary} />
              </Pressable>
              {showBanks && (
                <View
                  className="mt-2 max-h-60 rounded-xl border"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                  }}
                >
                  <ScrollView nestedScrollEnabled>
                    {GHANA_BANKS.map((bank) => (
                      <Pressable
                        key={bank.code}
                        className="border-b px-4 py-3"
                        style={{ borderColor: colors.border }}
                        onPress={() => {
                          store.setField("bankCode", bank.code);
                          setShowBanks(false);
                        }}
                      >
                        <Text
                          className="text-sm"
                          style={{
                            color:
                              store.bankCode === bank.code
                                ? colors.primary
                                : colors.text,
                          }}
                        >
                          {bank.name}
                        </Text>
                      </Pressable>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            <View>
              <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
                Account Number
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
                value={store.accountNumber}
                onChangeText={(v) => store.setField("accountNumber", v)}
                placeholder="Enter bank account number"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
              />
            </View>

            <View>
              <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
                Account Name
              </Text>
              <View className="flex-row items-center rounded-xl border px-4" style={{
                height: 56,
                borderColor: colors.border,
                backgroundColor: colors.card,
              }}>
                <TextInput
                  className="flex-1"
                  style={{
                    height: 56,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  value={store.settlementBusinessName}
                  onChangeText={(v) => store.setField("settlementBusinessName", v)}
                  placeholder={resolve.isFetching ? "Looking up name..." : "Name on account"}
                  placeholderTextColor={colors.textSecondary}
                  editable={!resolve.isFetching}
                />
                {resolve.isFetching && <ActivityIndicator size="small" color={colors.primary} />}
              </View>
              {resolve.isError && (
                <Text className="mt-1 text-xs" style={{ color: "#ef4444" }}>
                  Could not resolve account name
                </Text>
              )}
            </View>
          </View>
        )}

        {settlementType !== "" && (
          <Pressable
            className="mt-8 items-center rounded-xl px-6 py-4"
            style={{
              backgroundColor: isValid ? colors.primary : colors.border,
            }}
            onPress={handleSetup}
            disabled={!isValid || paymentSetup.isPending}
          >
            {paymentSetup.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-base font-semibold text-white">
                Set Up Payments
              </Text>
            )}
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
