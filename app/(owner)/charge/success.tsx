import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { CheckCircle } from "lucide-react-native";
import { useChargeStore } from "@/stores/charge.store";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { formatPhone, formatDateTime, formatReference } from "@/lib/format";

export default function SuccessScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { amount, customerPhone, customerName, reference, transactionId, reset } =
    useChargeStore();

  const formattedAmount = parseFloat(amount || "0").toFixed(2);
  const now = new Date().toISOString();

  const handleNewPayment = () => {
    reset();
    router.replace("/(owner)/charge/amount");
  };

  const handleViewReceipt = () => {
    const txnId = transactionId;
    reset();
    if (txnId) {
      router.replace(`/(owner)/transaction/${txnId}`);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Content */}
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <CheckCircle size={80} color={colors.success} />

          <Text
            style={{
              fontSize: 24,
              fontWeight: "700",
              color: colors.text,
              marginTop: 20,
            }}
          >
            Payment Received!
          </Text>

          {/* Amount */}
          <Text
            style={{
              fontSize: 36,
              fontWeight: "800",
              color: colors.success,
              marginTop: 12,
              letterSpacing: -1,
            }}
          >
            GH₵ {formattedAmount}
          </Text>

          {/* Details card */}
          <View
            style={{
              marginTop: 24,
              width: "100%",
              backgroundColor: colors.card,
              borderRadius: 14,
              padding: 16,
              gap: 12,
            }}
          >
            {/* Customer name */}
            {customerName && (
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                  Customer
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: colors.text }}
                  numberOfLines={1}
                >
                  {customerName}
                </Text>
              </View>
            )}

            {/* Phone */}
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Phone</Text>
              <Text style={{ fontSize: 14, fontWeight: "600", color: colors.text }}>
                {formatPhone(customerPhone)}
              </Text>
            </View>

            {/* Reference */}
            {reference && (
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                  Reference
                </Text>
                <Text
                  style={{ fontSize: 14, fontWeight: "600", color: colors.text }}
                  numberOfLines={1}
                >
                  {formatReference(reference)}
                </Text>
              </View>
            )}

            {/* Date/time */}
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>
                Date
              </Text>
              <Text style={{ fontSize: 14, fontWeight: "600", color: colors.text }}>
                {formatDateTime(now)}
              </Text>
            </View>
          </View>

          {/* Notification note */}
          <Text
            style={{
              fontSize: 12,
              color: colors.textSecondary,
              textAlign: "center",
              marginTop: 16,
            }}
          >
            Customer has been notified via mobile money
          </Text>
        </View>

        {/* Buttons */}
        <View style={{ paddingBottom: 16, gap: 12 }}>
          <Pressable
            onPress={handleNewPayment}
            style={{
              height: 52,
              borderRadius: 14,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: "600", color: "#fff" }}>
              New Payment
            </Text>
          </Pressable>

          <Pressable
            onPress={handleViewReceipt}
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
              View Receipt
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
