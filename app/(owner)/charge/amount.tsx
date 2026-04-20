import { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import Toast from "react-native-toast-message";
import { Delete, ArrowLeft, ChevronDown, ChevronLeft, Phone, UserRound } from "lucide-react-native";
import { useChargeStore } from "@/stores/charge.store";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCharge } from "@/hooks/useCharge";
import { usePhoneNetwork } from "@/hooks/usePhoneNetwork";
import { useResolveAccount } from "@/hooks/useResolveAccount";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { PROVIDERS } from "@/constants/providers";
import { detectProvider, isValidPhone } from "@/lib/validation";

type ActiveField = "amount" | "phone";

const MAX_AMOUNT = 5000;

const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "del"],
];

const PROVIDER_TO_MOMO: Record<string, string> = { mtn: "MTN", vod: "VOD", atl: "ATL" };

export default function ChargeScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const BackIcon = Platform.OS === "ios" ? ChevronLeft : ArrowLeft;
  const { activeBusinessId } = useBusinessSwitcher();
  const {
    amount,
    customerPhone,
    provider,
    setAmount,
    setCustomerPhone,
    setProvider,
    setChargeResult,
    setCustomerName,
  } = useChargeStore();

  const [activeField, setActiveField] = useState<ActiveField>("amount");
  const [limitShake, setLimitShake] = useState(false);
  const [hasManualProviderOverride, setHasManualProviderOverride] = useState(false);
  const activeFieldRef = useRef<ActiveField>("amount");
  const cursorOpacity = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;
  const autoProvider = usePhoneNetwork(customerPhone);
  const { charge } = useCharge("owner", activeBusinessId ?? undefined);

  const momoCode = provider ? PROVIDER_TO_MOMO[provider] ?? "" : "";
  const phoneComplete = isValidPhone(customerPhone);
  const {
    data: resolvedName,
    isLoading: resolvingName,
  } = useResolveAccount(customerPhone, momoCode, phoneComplete && momoCode.length > 0);

  useEffect(() => {
    const blink = Animated.loop(
      Animated.sequence([
        Animated.timing(cursorOpacity, { toValue: 0, duration: 500, easing: Easing.step0, useNativeDriver: true }),
        Animated.timing(cursorOpacity, { toValue: 1, duration: 500, easing: Easing.step0, useNativeDriver: true }),
      ]),
    );
    blink.start();
    return () => blink.stop();
  }, []);

  const providerInfo = provider ? PROVIDERS.find((p) => p.id === provider) : null;
  const keyBorder = mode === "dark" ? "#3A4560" : "#C8C8CE";

  useEffect(() => {
    if (!autoProvider) {
      if (!hasManualProviderOverride) setProvider(null);
      return;
    }

    if (!hasManualProviderOverride) setProvider(autoProvider);
  }, [autoProvider, hasManualProviderOverride, setProvider]);

  useEffect(() => {
    if (resolvedName) setCustomerName(resolvedName.accountName);
  }, [resolvedName]);

  const triggerLimitShake = useCallback(() => {
    setLimitShake(true);
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start(() => {
      setTimeout(() => setLimitShake(false), 1500);
    });
  }, []);

  const selectField = useCallback((field: ActiveField) => {
    activeFieldRef.current = field;
    setActiveField(field);
  }, []);

  const handlePhoneChange = (value: string) => {
    selectField("phone");
    const digitsOnly = value.replace(/\D/g, "").slice(0, 10);
    const detectedForInput = detectProvider(digitsOnly);
    if (digitsOnly.length < 3) {
      setHasManualProviderOverride(false);
      setProvider(null);
    } else if (!detectedForInput || (provider && detectedForInput !== provider)) {
      setHasManualProviderOverride(false);
    }
    setCustomerPhone(digitsOnly);
  };

  const handleProviderSelect = (nextProvider: typeof provider) => {
    if (!nextProvider) return;
    setHasManualProviderOverride(autoProvider !== nextProvider);
    setProvider(nextProvider);
  };

  const cycleProvider = () => {
    const currentIndex = provider ? PROVIDERS.findIndex((p) => p.id === provider) : -1;
    const nextProvider = PROVIDERS[(currentIndex + 1 + PROVIDERS.length) % PROVIDERS.length];
    if (!nextProvider) return;
    handleProviderSelect(nextProvider.id);
  };

  const revertToDetectedProvider = () => {
    if (!autoProvider) return;
    setHasManualProviderOverride(false);
    setProvider(autoProvider);
  };

  const handleKeyPress = (key: string) => {
    if (activeFieldRef.current === "amount") {
      if (key === "del") { setAmount(amount.slice(0, -1)); return; }
      if (key === ".") { if (amount.includes(".")) return; setAmount(amount + "."); return; }
      const next = amount + key;
      const parts = next.split(".");
      if (parts[1] && parts[1].length > 2) return;
      const num = parseFloat(next);
      if (num > MAX_AMOUNT) { triggerLimitShake(); return; }
      setAmount(next);
    } else {
      if (key === ".") return;
      if (key === "del") { setCustomerPhone(customerPhone.slice(0, -1)); return; }
      if (customerPhone.length >= 10) return;
      setCustomerPhone(customerPhone + key);
    }
  };

  const numAmount = parseFloat(amount);
  const amountValid = numAmount > 0 && numAmount <= MAX_AMOUNT;
  const phoneValid = isValidPhone(customerPhone) && provider !== null;
  const isValid = amountValid && phoneValid;
  const displayAmount = amount || "0";
  const atLimit = numAmount >= MAX_AMOUNT;

  const handleCharge = () => {
    if (!activeBusinessId || !provider) return;
    const { customerName } = useChargeStore.getState();
    charge.mutate(
      { amountGhs: parseFloat(amount), customerPhone, provider, ...(customerName ? { customerName } : {}) },
      {
        onSuccess: (result) => {
          setChargeResult(result.transactionId, result.reference, result.requiresOtp, result.displayText);
          const terminalStatus =
            result.status === "failed" || result.status === "abandoned" || result.status === "timeout";
          Toast.show({
            type: terminalStatus ? "error" : "success",
            text1: terminalStatus ? "Charge Not Completed" : "Payment Request Started",
            text2: terminalStatus
              ? result.displayText || "The payment request did not complete"
              : result.displayText || "Ask your client to check their phone and complete the payment prompt.",
          });
          router.replace("/(owner)/charge/waiting");
        },
        onError: (err) => {
          Toast.show({ type: "error", text1: "Charge Failed", text2: err.message });
        },
      },
    );
  };

  // Resolved name row content
  const nameContent = resolvingName && phoneComplete ? (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <ActivityIndicator size="small" color={colors.textSecondary} style={{ marginRight: 6 }} />
      <Text style={{ fontSize: 13, color: colors.textSecondary }}>Looking up name...</Text>
    </View>
  ) : !resolvingName && resolvedName && phoneComplete ? (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <UserRound size={14} color={colors.success} style={{ marginRight: 6 }} />
      <Text style={{ fontSize: 14, fontWeight: "600", color: colors.success }} numberOfLines={1}>
        {resolvedName.accountName}
      </Text>
    </View>
  ) : null;

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: 20 }}>
        {/* ── Header ── */}
        <View style={{ height: 48, flexDirection: "row", alignItems: "center", justifyContent: "center" }}>
          <Pressable
            style={{ position: "absolute", left: 0, paddingVertical: 8, paddingRight: 16 }}
            onPress={() => { useChargeStore.getState().reset(); router.back(); }}
          >
            <BackIcon size={22} color={colors.text} />
          </Pressable>
          <Text style={{ fontSize: 18, fontWeight: "700", color: colors.text }}>
            Receive Payment
          </Text>
        </View>

        {/* ── Amount display ── */}
        <Pressable style={{ marginTop: 4 }} onPressIn={() => selectField("amount")}>
          <Animated.View
            style={{
              borderRadius: 16,
              borderWidth: 2,
              paddingHorizontal: 16,
              paddingTop: 14,
              paddingBottom: 10,
              borderColor: limitShake ? "#ef4444" : activeField === "amount" ? colors.accent : colors.border,
              backgroundColor: limitShake ? "#ef444410" : activeField === "amount" ? `${colors.accent}08` : colors.card,
              transform: [{ translateX: shakeAnim }],
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", minHeight: 48 }}>
              <Text
                style={{ fontSize: 42, fontWeight: "800", color: limitShake ? "#ef4444" : colors.text, letterSpacing: -1 }}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {displayAmount}
              </Text>
              {activeField === "amount" && (
                <Animated.Text style={{ opacity: cursorOpacity, color: colors.accent, fontSize: 42, fontWeight: "300", marginLeft: 1 }}>
                  |
                </Animated.Text>
              )}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 2 }}>
              <Text style={{ fontSize: 13, fontWeight: "600", color: colors.textSecondary }}>GH₵</Text>
              <Text
                style={{
                  fontSize: 11,
                  color: atLimit || limitShake ? "#ef4444" : colors.textSecondary,
                  fontWeight: atLimit || limitShake ? "700" : "400",
                }}
              >
                {limitShake ? "Maximum amount is GH₵ " + MAX_AMOUNT.toLocaleString() : "Limit: GH₵ " + MAX_AMOUNT.toLocaleString()}
              </Text>
            </View>
          </Animated.View>
        </Pressable>

        {/* ── Customer section ── */}
        <Pressable style={{ marginTop: 16 }} onPressIn={() => selectField("phone")}>
          <View
            style={{
              borderRadius: 16,
              borderWidth: 2,
              borderColor: activeField === "phone" ? colors.accent : colors.border,
              backgroundColor: activeField === "phone" ? `${colors.accent}08` : colors.card,
              overflow: "hidden",
            }}
          >
            {/* Phone row */}
            <View style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 14, height: 54 }}>
              <Phone size={18} color={colors.textSecondary} style={{ marginRight: 10 }} />
              <View style={{ flex: 1, flexDirection: "row", alignItems: "center" }}>
                <TextInput
                  value={customerPhone}
                  onChangeText={handlePhoneChange}
                  onFocus={() => selectField("phone")}
                  onPressIn={() => selectField("phone")}
                  placeholder={activeField === "phone" ? "" : "024 567 8901"}
                  placeholderTextColor={colors.textSecondary}
                  maxLength={10}
                  showSoftInputOnFocus={false}
                  style={{
                    flex: 1,
                    fontSize: 17,
                    color: customerPhone ? colors.text : colors.textSecondary,
                    fontWeight: customerPhone ? "500" : "400",
                    paddingVertical: 0,
                  }}
                  selectionColor={colors.accent}
                />
              </View>
              {customerPhone.length >= 3 && (
                <Pressable
                  onPress={cycleProvider}
                  style={{
                    backgroundColor: providerInfo ? `${providerInfo.color}20` : colors.card,
                    borderRadius: 100,
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderWidth: 1,
                    borderColor: providerInfo ? providerInfo.color : colors.border,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 11,
                      fontWeight: "700",
                      color: providerInfo ? providerInfo.color : colors.textSecondary,
                    }}
                  >
                    {providerInfo ? providerInfo.name : "Choose"}
                  </Text>
                  <ChevronDown
                    size={12}
                    color={providerInfo ? providerInfo.color : colors.textSecondary}
                  />
                </Pressable>
              )}
            </View>

            {/* Resolved name / error strip */}
            {(nameContent || (!providerInfo && customerPhone.length >= 3)) && (
              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: activeField === "phone" ? `${colors.accent}30` : colors.border,
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  backgroundColor: mode === "dark" ? "#0D1525" : "#F8F8FA",
                }}
              >
                {nameContent}
                {!providerInfo && customerPhone.length >= 3 && (
                  <Text style={{ fontSize: 12, color: "#ef4444" }}>Unrecognized network prefix</Text>
                )}
              </View>
            )}
          </View>
          {autoProvider && hasManualProviderOverride && (
            <View style={{ marginTop: 8, flexDirection: "row", justifyContent: "flex-end" }}>
              <Pressable onPress={revertToDetectedProvider}>
                <Text style={{ fontSize: 11, fontWeight: "700", color: colors.accent }}>
                  Use detected {PROVIDERS.find((p) => p.id === autoProvider)?.name ?? autoProvider.toUpperCase()}
                </Text>
              </Pressable>
            </View>
          )}
        </Pressable>

        {/* ── Keypad ── */}
        <View style={{ flex: 1, marginTop: 16, paddingBottom: 12 }}>
          <View style={{ flex: 1, gap: 10 }}>
            {KEYS.map((row, ri) => (
              <View key={ri} style={{ flex: 1, flexDirection: "row", gap: 12 }}>
                {row.map((key) => {
                  const disabled = key === "." && activeField === "phone";
                  return (
                    <Pressable
                      key={key}
                      onPress={() => handleKeyPress(key)}
                      disabled={disabled}
                      style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                        borderRadius: 16,
                        backgroundColor: "transparent",
                        borderWidth: 1.5,
                        borderColor: keyBorder,
                        opacity: disabled ? 0.3 : 1,
                      }}
                    >
                      {key === "del" ? (
                        <Delete size={28} color={colors.text} />
                      ) : (
                        <Text style={{ fontSize: 30, fontWeight: "600", color: colors.text }}>
                          {key}
                        </Text>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>

          {/* ── Charge button ── */}
          <Pressable
            onPress={handleCharge}
            disabled={!isValid || charge.isPending}
            style={{
              marginTop: 20,
              height: 56,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 16,
              backgroundColor: isValid ? colors.primary : colors.border,
            }}
          >
            {charge.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={{ fontSize: 17, fontWeight: "700", color: "#fff" }}>
                {amountValid ? `Charge GH₵ ${parseFloat(amount).toFixed(2)}` : "Enter Amount"}
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
