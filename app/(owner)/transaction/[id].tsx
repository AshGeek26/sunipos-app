import { useState } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { CheckCircle, XCircle, Clock, Copy, ChevronDown, ChevronUp } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import BackButton from "@/components/BackButton";
import { useTransaction } from "@/hooks/useTransaction";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCashiers } from "@/hooks/useCashiers";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import {
  formatCurrency,
  formatDateTime,
  formatFailureReason,
  formatPhone,
  formatReference,
} from "@/lib/format";
import { calculateVatBreakdownFromGross } from "@/lib/vat";
import { useChargeStore } from "@/stores/charge.store";

const statusConfig = {
  success: { icon: CheckCircle, color: "#4CAF50", tint: "#4CAF5018", label: "Successful" },
  failed: { icon: XCircle, color: "#EF4444", tint: "#EF444418", label: "Failed" },
  pending: { icon: Clock, color: "#F59E0B", tint: "#F59E0B18", label: "Pending" },
} as const;

export default function TransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusinessId } = useBusinessSwitcher();
  const { cashiers } = useCashiers(activeBusinessId ?? "");
  const [showAdvanced, setShowAdvanced] = useState(false);

  const { data: txn, isLoading } = useTransaction(activeBusinessId ?? "", id ?? "");

  if (isLoading || !txn) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  const config = statusConfig[txn.status];
  const Icon = config.icon;
  const collectorLabel = txn.staffId
    ? (cashiers.data?.find((c) => c.id === txn.staffId)?.username ?? "Cashier")
    : "Owner";
  const vatBreakdown = calculateVatBreakdownFromGross(txn.amountPesewas);

  const prepareCustomerDraft = () => {
    useChargeStore.getState().prepareRetryDraft({
      amount: (txn.amountPesewas / 100).toFixed(2),
      customerPhone: txn.customerPhone ?? "",
      provider: txn.provider,
      customerName: txn.customerName ?? null,
    });
  };

  const handleRechargeCustomer = () => {
    prepareCustomerDraft();
    router.push("/(owner)/charge/amount");
  };

  const copyRef = async () => {
    await Clipboard.setStringAsync(txn.paystackReference);
    Toast.show({ type: "success", text1: "Reference copied" });
  };

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView className="flex-1" contentContainerClassName="px-5 pb-8 pt-4">
        <BackButton />

        <View className="mt-4 items-center rounded-2xl py-6" style={{ backgroundColor: config.tint }}>
          <Icon size={40} color={config.color} />
          <Text className="mt-2 text-2xl font-bold" style={{ color: colors.text }}>
            {formatCurrency(txn.amountPesewas)}
          </Text>
          <Text className="mt-1 text-sm font-semibold" style={{ color: config.color }}>
            {config.label}
          </Text>
          <Text className="mt-1 text-xs" style={{ color: colors.textSecondary }}>
            {formatDateTime(txn.createdAt)}
          </Text>
        </View>

        <SectionHeader title="Receipt Summary" colors={colors} />
        <View className="rounded-2xl p-4" style={{ backgroundColor: colors.card }}>
          <DetailRow
            label="Customer"
            value={txn.customerName || (txn.customerPhone ? formatPhone(txn.customerPhone) : "—")}
            colors={colors}
          />
          <DetailRow
            label="Network"
            value={txn.provider ? txn.provider.toUpperCase() : "—"}
            colors={colors}
          />
          <DetailRow
            label="Collected By"
            value={collectorLabel}
            colors={colors}
          />
          <DetailRow
            label="Paid At"
            value={txn.paidAt ? formatDateTime(txn.paidAt) : formatDateTime(txn.createdAt)}
            colors={colors}
            noBorder
          />
        </View>

        <View className="mt-6 gap-3">
          {(txn.status === "success" || txn.status === "failed") && (
            <Pressable
              onPress={handleRechargeCustomer}
              style={{
                height: 52,
                borderRadius: 14,
                backgroundColor: colors.primary,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text style={{ fontSize: 16, fontWeight: "700", color: "#fff" }}>
                {txn.status === "success" ? "Recharge Customer" : "Retry Payment"}
              </Text>
            </Pressable>
          )}

          <Pressable
            onPress={() => setShowAdvanced((prev) => !prev)}
            style={{
              height: 48,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: colors.border,
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
              backgroundColor: colors.card,
            }}
          >
            <Text style={{ fontSize: 15, fontWeight: "600", color: colors.text }}>
              {showAdvanced ? "Hide Breakdown" : "View Breakdown"}
            </Text>
            {showAdvanced ? (
              <ChevronUp size={18} color={colors.textSecondary} />
            ) : (
              <ChevronDown size={18} color={colors.textSecondary} />
            )}
          </Pressable>
        </View>

        {showAdvanced && (
          <>
            <SectionHeader title="Advanced Details" colors={colors} />
            <View className="rounded-2xl p-4" style={{ backgroundColor: colors.card }}>
              <View
                className="flex-row items-center justify-between border-b pb-3"
                style={{ borderColor: colors.border }}
              >
                <Text className="text-sm" style={{ color: colors.textSecondary }}>
                  Reference
                </Text>
                <Pressable className="flex-row items-center gap-1.5" onPress={copyRef}>
                  <Text
                    className="text-sm"
                    style={{ color: colors.text, fontFamily: "monospace" }}
                  >
                    {formatReference(txn.paystackReference)}
                  </Text>
                  <Copy size={14} color={colors.textSecondary} />
                </Pressable>
              </View>
              {txn.channel && <DetailRow label="Channel" value={txn.channel} colors={colors} />}
              {txn.status === "success" && (
                <>
                  <DetailRow label="Amount" value={formatCurrency(txn.amountPesewas)} colors={colors} />
                  <DetailRow
                    label="Paystack Fee"
                    value={`-${formatCurrency(txn.paystackFeesPesewas ?? 0)}`}
                    colors={colors}
                  />
                  <DetailRow
                    label="Platform Fee"
                    value={`-${formatCurrency(txn.platformFeesPesewas ?? 0)}`}
                    colors={colors}
                  />
                  <DetailRow
                    label="You Receive"
                    value={formatCurrency(txn.merchantSettlementPesewas ?? 0)}
                    colors={colors}
                  />
                  <DetailRow
                    label="Taxable Amount"
                    value={formatCurrency(vatBreakdown.taxablePesewas)}
                    colors={colors}
                  />
                  <DetailRow
                    label="VAT (15%)"
                    value={formatCurrency(vatBreakdown.vatPesewas)}
                    colors={colors}
                  />
                  <DetailRow
                    label="Gross Amount"
                    value={formatCurrency(vatBreakdown.grossPesewas)}
                    colors={colors}
                    noBorder
                  />
                </>
              )}
              {txn.status !== "success" && (
                <DetailRow
                  label="Status"
                  value={config.label}
                  colors={colors}
                  noBorder
                />
              )}
            </View>
            {txn.status === "success" && (
              <Text className="mt-2 text-xs" style={{ color: colors.textSecondary }}>
                This advanced view keeps the fee and VAT-style breakdown available for records without making the main receipt too long.
              </Text>
            )}
          </>
        )}

        {txn.failureReason && (
          <>
            <SectionHeader title="Failure Reason" colors={colors} />
            <View className="rounded-2xl p-4" style={{ backgroundColor: `${colors.danger}12` }}>
              <Text className="text-sm" style={{ color: colors.danger }}>
                {formatFailureReason(txn.failureReason)}
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({
  title,
  colors,
}: {
  title: string;
  colors: ReturnType<typeof getColors>;
}) {
  return (
    <Text
      className="mb-2 mt-5 text-xs font-semibold uppercase tracking-wider"
      style={{ color: colors.textSecondary }}
    >
      {title}
    </Text>
  );
}

function DetailRow({
  label,
  value,
  colors,
  noBorder,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof getColors>;
  noBorder?: boolean | undefined;
}) {
  return (
    <View
      className={`flex-row items-center justify-between py-3 ${noBorder ? "" : "border-b"}`}
      style={noBorder ? undefined : { borderColor: colors.border }}
    >
      <Text className="text-sm" style={{ color: colors.textSecondary }}>
        {label}
      </Text>
      <Text className="text-sm" style={{ color: colors.text, maxWidth: "60%", textAlign: "right" }}>
        {value}
      </Text>
    </View>
  );
}
