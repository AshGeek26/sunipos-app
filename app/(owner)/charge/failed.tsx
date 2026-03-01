import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { XCircle } from "lucide-react-native";
import { useChargeStore } from "@/stores/charge.store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { formatPhone } from "@/lib/format";

function mapFailureReason(reason: string | null): string {
  if (!reason) return "The payment could not be completed.";
  const lower = reason.toLowerCase();
  if (lower.includes("insufficient")) return "Insufficient Funds";
  if (lower.includes("timed out") || lower.includes("timeout"))
    return "The customer did not approve in time";
  if (lower.includes("not completed") || lower.includes("declined"))
    return "The customer did not complete the payment";
  return reason;
}

export default function FailedScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { amount, customerPhone, customerName, failureReason, reset } =
    useChargeStore();

  const formattedAmount = parseFloat(amount || "0").toFixed(2);

  const handleTryAgain = () => {
    // Navigate WITHOUT resetting — fields stay pre-filled
    router.replace("/(owner)/charge/amount");
  };

  const handleDone = () => {
    reset();
    router.replace("/(owner)/(tabs)");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Content */}
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <XCircle size={80} color={colors.danger} />

          <Text
            style={{
              fontSize: 24,
              fontWeight: "700",
              color: colors.text,
              marginTop: 20,
            }}
          >
            Payment Failed
          </Text>

          {/* Amount */}
          <Text
            style={{
              fontSize: 36,
              fontWeight: "800",
              color: colors.text,
              marginTop: 12,
              letterSpacing: -1,
            }}
          >
            GH₵ {formattedAmount}
          </Text>

          {/* Customer info */}
          <View style={{ marginTop: 12, alignItems: "center" }}>
            {customerName && (
              <Text
                style={{
                  fontSize: 16,
                  color: colors.text,
                  fontWeight: "500",
                }}
              >
                {customerName}
              </Text>
            )}
            <Text
              style={{
                fontSize: 14,
                color: colors.textSecondary,
                marginTop: customerName ? 2 : 0,
              }}
            >
              {formatPhone(customerPhone)}
            </Text>
          </View>

          {/* Failure reason */}
          <View
            style={{
              marginTop: 20,
              backgroundColor: `${colors.danger}10`,
              borderRadius: 12,
              paddingHorizontal: 20,
              paddingVertical: 14,
              width: "100%",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontSize: 14,
                color: colors.danger,
                textAlign: "center",
                fontWeight: "500",
                lineHeight: 20,
              }}
            >
              {mapFailureReason(failureReason)}
            </Text>
          </View>
        </View>

        {/* Buttons */}
        <View style={{ paddingBottom: 16, gap: 12 }}>
          <Pressable
            onPress={handleTryAgain}
            style={{
              height: 52,
              borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#fff" }}>
              Try Again
            </Text>
          </Pressable>

          <Pressable
            onPress={handleDone}
            style={{
              height: 52,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600", color: colors.text }}>
              Done
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
