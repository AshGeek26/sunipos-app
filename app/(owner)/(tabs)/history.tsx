import { useEffect, useMemo, useState } from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import PeriodFilter from "@/components/PeriodFilter";
import CollectorDropdown from "@/components/CollectorDropdown";
import { type StatusFilter } from "@/components/StatusDropdown";
import EarningsCard from "@/components/EarningsCard";
import TransactionList from "@/components/TransactionList";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useTransactionSummary } from "@/hooks/useTransactionSummary";
import { useTransactions } from "@/hooks/useTransactions";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useCashiers } from "@/hooks/useCashiers";

type Period = "today" | "week" | "month" | "all";

export default function HistoryScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusinessId } = useBusinessSwitcher();
  const [period, setPeriod] = useState<Period>("today");
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedCollector, setSelectedCollector] = useState<string>("all");
  const { cashiers } = useCashiers(activeBusinessId ?? "");

  const ownerOnly = selectedCollector === "owner";
  const staffIdFilter =
    selectedCollector !== "all" && selectedCollector !== "owner"
      ? selectedCollector
      : undefined;
  const cashierMap = useMemo(
    () => new Map((cashiers.data ?? []).map((c) => [c.id, c.username])),
    [cashiers.data],
  );

  const summary = useTransactionSummary({
    businessId: activeBusinessId ?? "",
    period,
    ownerOnly,
    staffId: staffIdFilter,
  });

  const transactions = useTransactions({
    businessId: activeBusinessId ?? "",
    page,
    limit: 20,
    period,
    status: statusFilter === "all" ? undefined : statusFilter,
    ownerOnly,
    staffId: staffIdFilter,
  });

  useRefreshOnFocus(() => {
    summary.refetch();
    transactions.refetch();
  });

  useEffect(() => {
    setPage(1);
  }, [period, statusFilter, selectedCollector, activeBusinessId]);

  const hasMore =
    (transactions.data?.pagination?.page ?? 0) <
    (transactions.data?.pagination?.totalPages ?? 0);

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <View className="flex-1 px-5 pt-4">
        <Text className="mb-4 text-xl font-bold" style={{ color: colors.text }}>
          Transaction History
        </Text>

        <View className="flex-row items-center justify-between">
          <PeriodFilter selected={period} onSelect={setPeriod} />
        </View>

        <View className="mt-4">
          <EarningsCard
            summary={summary.data}
            isLoading={summary.isLoading}
            period={period}
            statusFilter={statusFilter}
            onChangeStatus={(next) => {
              setStatusFilter(next);
              setPage(1);
            }}
            headerRight={(
              <CollectorDropdown
                value={selectedCollector}
                onChange={(next) => {
                  setSelectedCollector(next);
                  setPage(1);
                }}
                cashiers={cashiers.data ?? []}
                variant="card"
              />
            )}
          />
        </View>

        <View className="mt-4 flex-1">
          <TransactionList
            transactions={transactions.data?.data ?? []}
            isLoading={transactions.isLoading}
            hasMore={hasMore}
            onLoadMore={() => setPage((p) => p + 1)}
            getCollectorLabel={(txn) => {
              if (!txn.staffId) return "Collected by Owner";
              const username = cashierMap.get(txn.staffId);
              return username ? `Collected by ${username}` : "Collected by Cashier";
            }}
            onPressItem={(txn) =>
              router.push(`/(owner)/transaction/${txn.id}`)
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
