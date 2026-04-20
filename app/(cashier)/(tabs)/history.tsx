import { useEffect, useState } from "react";
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import PeriodFilter from "@/components/PeriodFilter";
import EarningsCard from "@/components/EarningsCard";
import TransactionList from "@/components/TransactionList";
import { useCashierSummary } from "@/hooks/useCashierSummary";
import { useCashierTransactions } from "@/hooks/useCashierTransactions";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

type Period = "today" | "week" | "month" | "all";

export default function CashierHistoryScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const [period, setPeriod] = useState<Period>("today");
  const [page, setPage] = useState(1);

  const summary = useCashierSummary(period);
  const transactions = useCashierTransactions({ page, limit: 20, period });

  useRefreshOnFocus(() => {
    summary.refetch();
    transactions.refetch();
  });

  useEffect(() => {
    setPage(1);
  }, [period]);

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
          My Transactions
        </Text>

        <PeriodFilter selected={period} onSelect={setPeriod} />

        <View className="mt-4">
          <EarningsCard summary={summary.data} isLoading={summary.isLoading} period={period} />
        </View>

        <View className="mt-4 flex-1">
          <TransactionList
            transactions={transactions.data?.data ?? []}
            isLoading={transactions.isLoading}
            hasMore={hasMore}
            onLoadMore={() => setPage((p) => p + 1)}
            onPressItem={(txn) =>
              router.push(`/(cashier)/transaction/${txn.id}`)
            }
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
