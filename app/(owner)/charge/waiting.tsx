import { useEffect, useRef, useState, useCallback } from "react";
import { View, Text, Pressable, ActivityIndicator, TextInput, Keyboard } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Smartphone, RotateCw, ArrowLeft } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { useChargeStore } from "@/stores/charge.store";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCharge } from "@/hooks/useCharge";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { formatClientActionMessage, formatPhone } from "@/lib/format";
import { supabase } from "@/lib/supabase";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { CHARGE_TIMEOUT_MS, CHARGE_OTP_TIMEOUT_MS, CHARGE_POLL_INTERVAL_MS } from "@/constants/charge";

export default function WaitingScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusinessId } = useBusinessSwitcher();
  const {
    amount,
    customerPhone,
    customerName,
    provider,
    transactionId,
    reference,
    displayText,
    requiresOtp,
    setChargeResult,
    setFailureReason,
  } = useChargeStore();
  const { charge, verify, submitOtp } = useCharge("owner", activeBusinessId ?? undefined);

  const [elapsed, setElapsed] = useState(0);
  const [resending, setResending] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpPhaseComplete, setOtpPhaseComplete] = useState(!requiresOtp);
  const maxTimeoutMs = requiresOtp ? CHARGE_OTP_TIMEOUT_MS : CHARGE_TIMEOUT_MS;
  const isTerminalStatus = (status: string) =>
    status === "failed" || status === "abandoned" || status === "timeout";
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const startTimeRef = useRef(Date.now());
  const navigatedRef = useRef(false);
  const requiresOtpRef = useRef(requiresOtp);
  const otpPhaseCompleteRef = useRef(otpPhaseComplete);
  const timeoutHandledRef = useRef(false);

  useEffect(() => {
    requiresOtpRef.current = requiresOtp;
  }, [requiresOtp]);

  useEffect(() => {
    otpPhaseCompleteRef.current = otpPhaseComplete;
  }, [otpPhaseComplete]);

  const navigateTo = useCallback((screen: "success" | "failed") => {
    if (navigatedRef.current) return;
    navigatedRef.current = true;
    // Clean up
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    clearInterval(pollRef.current);
    clearInterval(timerRef.current);
    timeoutHandledRef.current = true;
    router.replace(`/(owner)/charge/${screen}`);
  }, []);

  const handleStatusUpdate = useCallback(
    (status: string, failReason?: string | null) => {
      if (status === "success") {
        navigateTo("success");
      } else if (status === "failed") {
        setFailureReason(
          failReason ??
            "The payment was not completed and the provider did not return a clear reason.",
        );
        navigateTo("failed");
      }
    },
    [navigateTo, setFailureReason],
  );

  const setupSubscriptions = useCallback(
    (txnId: string) => {
      navigatedRef.current = false;

      // Realtime subscription
      const channel = supabase
        .channel(`txn:${txnId}`)
        .on(
          "postgres_changes",
          {
            event: "UPDATE",
            schema: "public",
            table: "transactions",
            filter: `id=eq.${txnId}`,
          },
          (payload) => {
            const row = payload.new as { status: string; failure_reason?: string | null };
            handleStatusUpdate(row.status, row.failure_reason);
          },
        )
        .subscribe();
      channelRef.current = channel;

      // Polling fallback
      pollRef.current = setInterval(async () => {
        // Pause verification while OTP is still required so we don't fail early.
        if (requiresOtpRef.current && !otpPhaseCompleteRef.current) return;
        try {
          const txn = await verify.mutateAsync(txnId);
          handleStatusUpdate(txn.status, txn.failureReason);
        } catch {
          // Continue polling on error
        }
      }, CHARGE_POLL_INTERVAL_MS);

      // Timer
      startTimeRef.current = Date.now();
      setElapsed(0);
      timeoutHandledRef.current = false;
      timerRef.current = setInterval(() => {
        const now = Date.now();
        const ms = now - startTimeRef.current;
        const effectiveElapsed = Math.min(ms, maxTimeoutMs);
        setElapsed(effectiveElapsed);

        const timeoutMs = requiresOtpRef.current ? CHARGE_OTP_TIMEOUT_MS : CHARGE_TIMEOUT_MS;
        if (ms >= timeoutMs && !timeoutHandledRef.current) {
          timeoutHandledRef.current = true;
          clearInterval(timerRef.current);
          // Final verify attempt
          verify
            .mutateAsync(txnId)
            .then((txn) => {
              if (txn.status === "success") {
                navigateTo("success");
              } else {
                setFailureReason(
                  "Payment request timed out without provider confirmation",
                );
                navigateTo("failed");
              }
            })
            .catch(() => {
              setFailureReason(
                "Payment request timed out without provider confirmation",
              );
              navigateTo("failed");
            });
        }
      }, 1000);
      },
    [handleStatusUpdate, navigateTo, setFailureReason, verify],
  );

  // Initial setup
  useEffect(() => {
    if (!transactionId) return;
    setupSubscriptions(transactionId);

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
      clearInterval(pollRef.current);
      clearInterval(timerRef.current);
    };
  }, [transactionId]);

  const handleResend = () => {
    if (!activeBusinessId || !provider) return;
    // Clean up old subscriptions
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    clearInterval(pollRef.current);
    clearInterval(timerRef.current);
    navigatedRef.current = false;
    setResending(true);

    charge.mutate(
      { amountGhs: parseFloat(amount), customerPhone, provider, ...(customerName ? { customerName } : {}) },
      {
        onSuccess: (result) => {
          setChargeResult(result.transactionId, result.reference, result.requiresOtp, result.displayText);
          setOtpPhaseComplete(!result.requiresOtp);
          setOtpError(null);
          setOtp("");
          Keyboard.dismiss();
          setResending(false);
          if (isTerminalStatus(result.status)) {
            setFailureReason(result.displayText || "The payment request did not complete");
            navigateTo("failed");
            return;
          }
          Toast.show({
            type: "success",
            text1: result.requiresOtp ? "OTP Required" : "Payment Request Restarted",
            text2: formatClientActionMessage(result.displayText, result.requiresOtp),
          });
          setupSubscriptions(result.transactionId);
        },
        onError: (err) => {
          setResending(false);
          Toast.show({ type: "error", text1: "Resend Failed", text2: err.message });
          // Re-subscribe to old transaction
          if (transactionId) setupSubscriptions(transactionId);
        },
      },
    );
  };

  const handleSubmitOtp = () => {
    if (!transactionId) return;
    const trimmedOtp = otp.trim();
    if (!/^\d{4,8}$/.test(trimmedOtp)) {
      Toast.show({ type: "error", text1: "Invalid OTP", text2: "Enter a 4-8 digit OTP code" });
      setOtpError("Enter a valid 4-8 digit OTP");
      return;
    }
    setOtpError(null);

    submitOtp.mutate(
      { txnId: transactionId, otp: trimmedOtp },
      {
        onSuccess: (result) => {
          setChargeResult(result.transactionId, result.reference, result.requiresOtp, result.displayText);
          setOtpPhaseComplete(!result.requiresOtp);
          setOtpError(null);
          setOtp("");
          Keyboard.dismiss();
          if (isTerminalStatus(result.status)) {
            setFailureReason(result.displayText || "The OTP could not be completed");
            navigateTo("failed");
            return;
          }
          Toast.show({
            type: "success",
            text1: result.requiresOtp ? "More Confirmation Needed" : "OTP Submitted",
            text2: formatClientActionMessage(result.displayText, result.requiresOtp),
          });
        },
        onError: (err) => {
          setOtpError(err.message);
          Toast.show({ type: "error", text1: "OTP Submission Failed", text2: err.message });
        },
      },
    );
  };

  const handleGoBack = () => {
    // Navigate back WITHOUT resetting store — fields stay pre-filled
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    clearInterval(pollRef.current);
    clearInterval(timerRef.current);
    Keyboard.dismiss();
    router.replace("/(owner)/charge/amount");
  };

  const totalSec = Math.floor(elapsed / 1000);
  const minutes = Math.floor(totalSec / 60);
  const seconds = totalSec % 60;
  const maxMin = Math.floor(maxTimeoutMs / 60000);
  const maxSec = Math.floor((maxTimeoutMs % 60000) / 1000);
  const timerText = `${minutes}:${seconds.toString().padStart(2, "0")} / ${maxMin}:${maxSec.toString().padStart(2, "0")}`;
  const formattedAmount = parseFloat(amount).toFixed(2);
  const waitingMessage = requiresOtp
    ? formatClientActionMessage(displayText, true)
    : formatClientActionMessage(displayText, false);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        <Pressable
          onPress={Keyboard.dismiss}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
        {/* Content */}
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <Smartphone size={56} color={colors.accent} />

          <Text
            style={{
              fontSize: 22,
              fontWeight: "700",
              color: colors.text,
              marginTop: 20,
              textAlign: "center",
            }}
          >
            Waiting For Client Confirmation
          </Text>

          {/* Amount */}
          <Text
            style={{
              fontSize: 36,
              fontWeight: "800",
              color: colors.text,
              marginTop: 16,
              letterSpacing: -1,
            }}
          >
            GH₵ {formattedAmount}
          </Text>

          {/* Customer info */}
          <View style={{ marginTop: 12, alignItems: "center" }}>
            <Text style={{ fontSize: 16, color: colors.text, fontWeight: "500" }}>
              {formatPhone(customerPhone)}
            </Text>
            {customerName && (
              <Text
                style={{
                  fontSize: 14,
                  color: colors.textSecondary,
                  marginTop: 2,
                }}
              >
                {customerName}
              </Text>
            )}
          </View>

          {/* Subtitle + spinner */}
          {resending ? (
            <>
              <ActivityIndicator
                size="large"
                color={colors.accent}
                style={{ marginTop: 24 }}
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "600",
                  color: colors.accent,
                  marginTop: 12,
                }}
              >
                Resending prompt...
              </Text>
            </>
          ) : (
            <>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.textSecondary,
                  textAlign: "center",
                  marginTop: 16,
                  lineHeight: 18,
                }}
              >
                {waitingMessage}
              </Text>

              <ActivityIndicator
                size="large"
                color={colors.accent}
                style={{ marginTop: 24 }}
              />

              <Text
                style={{
                  fontSize: 14,
                  color: colors.textSecondary,
                  marginTop: 12,
                  fontVariant: ["tabular-nums"],
                }}
              >
                {timerText}
              </Text>
            </>
          )}

          {requiresOtp && (
            <View style={{ width: "100%", marginTop: 16, gap: 10 }}>
              <TextInput
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP code"
                keyboardType="number-pad"
                maxLength={8}
                returnKeyType="done"
                onSubmitEditing={handleSubmitOtp}
                style={{
                  height: 48,
                  borderRadius: 12,
                  borderWidth: 1.5,
                  borderColor: colors.border,
                  color: colors.text,
                  paddingHorizontal: 14,
                  backgroundColor: colors.card,
                }}
                placeholderTextColor={colors.textSecondary}
              />
              {otpError && (
                <Text style={{ fontSize: 12, color: colors.danger }}>
                  {otpError}
                </Text>
              )}
              <Pressable
                onPress={handleSubmitOtp}
                disabled={submitOtp.isPending}
                style={{
                  height: 48,
                  borderRadius: 12,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: `${colors.accent}20`,
                  borderWidth: 1.5,
                  borderColor: colors.accent,
                  opacity: submitOtp.isPending ? 0.6 : 1,
                }}
              >
                {submitOtp.isPending ? (
                  <ActivityIndicator color={colors.accent} size="small" />
                ) : (
                  <Text style={{ fontSize: 15, fontWeight: "700", color: colors.accent }}>
                    Submit OTP
                  </Text>
                )}
              </Pressable>
            </View>
          )}

          {/* Reference */}
          {reference && (
            <Text
              style={{
                fontSize: 11,
                color: colors.textSecondary,
                marginTop: 8,
              }}
            >
              Ref: {reference}
            </Text>
          )}
        </View>

        {/* Buttons */}
        <View style={{ paddingBottom: 16, gap: 12 }}>
          <Pressable
            onPress={handleResend}
            disabled={charge.isPending}
            style={{
              height: 52,
              borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
              opacity: charge.isPending ? 0.6 : 1,
            }}
          >
            {charge.isPending ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <>
                <RotateCw size={18} color="#fff" />
                <Text style={{ fontSize: 16, fontWeight: "600", color: "#fff" }}>
                  Resend Prompt
                </Text>
              </>
            )}
          </Pressable>

          <Pressable
            onPress={handleGoBack}
            style={{
              height: 52,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
            }}
          >
            <ArrowLeft size={18} color={colors.text} />
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
              Go Back
            </Text>
          </Pressable>

          <Text
            style={{
              fontSize: 11,
              color: colors.textSecondary,
              textAlign: "center",
            }}
          >
            If the customer does not receive the prompt, you can resend it or go back and retry.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
