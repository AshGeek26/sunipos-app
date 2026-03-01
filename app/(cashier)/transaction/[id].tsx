import { View, Text, ScrollView, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams } from "expo-router";
import { CheckCircle, XCircle, Clock, Copy } from "lucide-react-native";
import * as Clipboard from "expo-clipboard";
import Toast from "react-native-toast-message";
import BackButton from "@/components/BackButton";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import type { Transaction } from "@/types/transaction";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { formatCurrency, formatDateTime, formatPhone } from "@/lib/format";

const statusConfig = {
  success: { icon: CheckCircle, color: "#4CAF50", tint: "#4CAF5018", label: "Successful" },
  failed: { icon: XCircle, color: "#EF4444", tint: "#EF444418", label: "Failed" },
  pending: { icon: Clock, color: "#F59E0B", tint: "#F59E0B18", label: "Pending" },
} as const;

export default function CashierTransactionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mode = useThemeMode();
  const colors = getColors(mode);

  const { data: txnList } = useQuery({
    queryKey: ["cashierTransactions", "detail", id],
    queryFn: () => api.getPaginated<Transaction>("/cashier/transactions?limit=100"),
    enabled: !!id,
  });

  const txn = txnList?.data.find((t) => t.id === id);

  if (!txn) {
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

  const copyRef = async () => {
    await Clipboard.setStringAsync(txn.paystackReference);
    Toast.show({ type: "success", text1: "Reference copied" });
  };

  const truncateRef = (ref: string) =>
    ref.length > 20 ? `${ref.slice(0, 10)}...${ref.slice(-8)}` : ref;

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-8 pt-4"
      >
        <BackButton />

        {/* Status hero */}
        <View
          className="mt-4 items-center rounded-2xl py-6"
          style={{ backgroundColor: config.tint }}
        >
          <Icon size={40} color={config.color} />
          <Text
            className="mt-2 text-2xl font-bold"
            style={{ color: colors.text }}
          >
            {formatCurrency(txn.amountPesewas)}
          </Text>
          <Text
            className="mt-1 text-sm font-semibold"
            style={{ color: config.color }}
          >
            {config.label}
          </Text>
          <Text
            className="mt-1 text-xs"
            style={{ color: colors.textSecondary }}
          >
            {formatDateTime(txn.createdAt)}
          </Text>
        </View>

        {/* Customer section */}
        <SectionHeader title="Customer" colors={colors} />
        <View
          className="rounded-2xl p-4"
          style={{ backgroundColor: colors.card }}
        >
          {txn.customerName && (
            <DetailRow
              label="Name"
              value={txn.customerName}
              colors={colors}
            />
          )}
          <DetailRow
            label="Phone"
            value={txn.customerPhone ? formatPhone(txn.customerPhone) : "—"}
            colors={colors}
            noBorder={!txn.provider}
          />
          {txn.provider && (
            <DetailRow
              label="Network"
              value={txn.provider.toUpperCase()}
              colors={colors}
              noBorder
            />
          )}
        </View>

        {/* Payment section */}
        <SectionHeader title="Payment" colors={colors} />
        <View
          className="rounded-2xl p-4"
          style={{ backgroundColor: colors.card }}
        >
          <View
            className="flex-row items-center justify-between border-b pb-3"
            style={{ borderColor: colors.border }}
          >
            <Text className="text-sm" style={{ color: colors.textSecondary }}>
              Reference
            </Text>
            <Pressable
              className="flex-row items-center gap-1.5"
              onPress={copyRef}
            >
              <Text
                className="text-sm"
                style={{ color: colors.text, fontFamily: "monospace" }}
              >
                {truncateRef(txn.paystackReference)}
              </Text>
              <Copy size={14} color={colors.textSecondary} />
            </Pressable>
          </View>
          {txn.paidAt && (
            <DetailRow
              label="Paid At"
              value={formatDateTime(txn.paidAt)}
              colors={colors}
              noBorder
            />
          )}
        </View>

        {/* Failure reason */}
        {txn.failureReason && (
          <>
            <SectionHeader title="Failure Reason" colors={colors} />
            <View
              className="rounded-2xl p-4"
              style={{ backgroundColor: `${colors.danger}12` }}
            >
              <Text
                className="text-sm"
                style={{ color: colors.danger }}
              >
                {txn.failureReason}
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
      <Text className="text-sm" style={{ color: colors.text }}>
        {value}
      </Text>
    </View>
  );
}
