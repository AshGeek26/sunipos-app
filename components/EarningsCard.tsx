import { View, Text, Pressable } from "react-native";
import type { ReactNode } from "react";
import { formatCurrency } from "@/lib/format";
import type { TransactionSummary } from "@/types/transaction";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import type { TransactionStatus } from "@/types/transaction";

type Period = "today" | "week" | "month" | "all";

const periodLabels: Record<Period, string> = {
  today: "Today's Earnings",
  week: "This Week's Earnings",
  month: "This Month's Earnings",
  all: "All-Time Earnings",
};

interface Props {
  summary: TransactionSummary | undefined;
  isLoading: boolean;
  period?: Period | undefined;
  statusFilter?: TransactionStatus | "all" | undefined;
  onChangeStatus?: ((next: TransactionStatus | "all") => void) | undefined;
  headerRight?: ReactNode | undefined;
}

export default function EarningsCard({
  summary,
  isLoading,
  period = "today",
  statusFilter = "all",
  onChangeStatus,
  headerRight,
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  const title = periodLabels[period];
  // Dark mode: lighter than app bg (#1A1A2E) so card floats
  // Light mode: medium slate, not jarring against white
  const cardBg = mode === "dark" ? "#293548" : "#334155";
  const total = summary?.transactionCount ?? 0;
  const success = summary?.successCount ?? 0;
  const pending = summary?.pendingCount ?? 0;
  const failed = summary?.failedCount ?? 0;

  return (
    <View className="rounded-2xl" style={{ backgroundColor: cardBg }}>
      {/* Main section */}
      <View className="px-5 pb-4 pt-5">
        <View className="flex-row items-center justify-between">
          <Text className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {title}
          </Text>
          {headerRight}
        </View>

        <Text className="mt-2 text-3xl font-bold text-white">
          {isLoading
            ? "---"
            : formatCurrency(summary?.totalSettlementPesewas ?? 0)}
        </Text>

        <Text className="mt-1 text-xs text-slate-400">
          {isLoading
            ? ""
            : `${total} transaction${total !== 1 ? "s" : ""}`}
        </Text>
      </View>

      {/* Status breakdown */}
      {!isLoading && total > 0 && (
        <View
          className="mx-4 flex-row rounded-xl px-2 py-2"
          style={{ backgroundColor: "rgba(255,255,255,0.06)" }}
        >
          <StatusChip
            label="All"
            count={total}
            active={statusFilter === "all"}
            color="#94A3B8"
            onPress={() => onChangeStatus?.("all")}
          />
          <StatusChip
            label="Successful"
            count={success}
            active={statusFilter === "success"}
            color="#4CAF50"
            onPress={() => onChangeStatus?.("success")}
          />
          <StatusChip
            label="Pending"
            count={pending}
            active={statusFilter === "pending"}
            color="#F59E0B"
            onPress={() => onChangeStatus?.("pending")}
          />
          <StatusChip
            label="Failed"
            count={failed}
            active={statusFilter === "failed"}
            color="#EF4444"
            onPress={() => onChangeStatus?.("failed")}
          />
        </View>
      )}

      {/* Divider */}
      <View
        className="mx-5 my-3"
        style={{ height: 1, backgroundColor: "rgba(255,255,255,0.08)" }}
      />

      {/* Stats row */}
      <View className="flex-row px-5 pb-5">
        <View className="flex-1">
          <Text className="text-xs text-slate-400">Charged</Text>
          <Text className="mt-0.5 text-sm font-semibold text-white">
            {isLoading
              ? "-"
              : formatCurrency(summary?.totalAmountPesewas ?? 0)}
          </Text>
        </View>
        <View
          className="mx-3"
          style={{ width: 1, backgroundColor: "rgba(255,255,255,0.08)" }}
        />
        <View className="flex-1">
          <Text className="text-xs text-slate-400">Fees</Text>
          <Text className="mt-0.5 text-sm font-semibold text-white">
            {isLoading
              ? "-"
              : formatCurrency(summary?.totalFeesPesewas ?? 0)}
          </Text>
        </View>
        <View
          className="mx-3"
          style={{ width: 1, backgroundColor: "rgba(255,255,255,0.08)" }}
        />
        <View className="flex-1">
          <Text className="text-xs text-slate-400">Net</Text>
          <Text
            className="mt-0.5 text-sm font-semibold"
            style={{ color: "#4CAF50" }}
          >
            {isLoading
              ? "-"
              : formatCurrency(summary?.totalSettlementPesewas ?? 0)}
          </Text>
        </View>
      </View>
    </View>
  );
}

function StatusChip({
  label,
  count,
  active,
  color,
  onPress,
}: {
  label: string;
  count: number;
  active: boolean;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      className="mx-1 flex-1 items-center rounded-md py-1.5"
      style={{
        backgroundColor: active ? `${color}33` : `${color}14`,
        borderWidth: 1,
        borderColor: active ? color : `${color}55`,
      }}
      onPress={onPress}
    >
      <Text className="text-[11px]" style={{ color: active ? color : `${color}CC` }}>
        {label}
      </Text>
      <Text className="mt-0.5 text-xs font-semibold" style={{ color: active ? color : "#F8FAFC" }}>
        {count}
      </Text>
    </Pressable>
  );
}
