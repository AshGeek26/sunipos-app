import { useState } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Banknote } from "lucide-react-native";
import BusinessSwitcher from "@/components/BusinessSwitcher";
import EarningsCard from "@/components/EarningsCard";
import CollectorDropdown from "@/components/CollectorDropdown";
import { type StatusFilter } from "@/components/StatusDropdown";
import TransactionCard from "@/components/TransactionCard";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useTransactionSummary } from "@/hooks/useTransactionSummary";
import { useTransactions } from "@/hooks/useTransactions";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useChargeStore } from "@/stores/charge.store";
import { useCashiers } from "@/hooks/useCashiers";

export default function OwnerDashboard() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusinessId } = useBusinessSwitcher();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedCollector, setSelectedCollector] = useState<string>("all");
  const { cashiers } = useCashiers(activeBusinessId ?? "");
  const ownerOnly = selectedCollector === "owner";
  const staffIdFilter =
    selectedCollector !== "all" && selectedCollector !== "owner"
      ? selectedCollector
      : undefined;

  const summary = useTransactionSummary({
    businessId: activeBusinessId ?? "",
    period: "today",
    ownerOnly,
    staffId: staffIdFilter,
  });

  const transactions = useTransactions({
    businessId: activeBusinessId ?? "",
    limit: 5,
    period: "today",
    status: statusFilter === "all" ? undefined : statusFilter,
    ownerOnly,
    staffId: staffIdFilter,
  });

  useRefreshOnFocus(() => {
    summary.refetch();
    transactions.refetch();
  });

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <View className="flex-1 px-5 pt-4">
        <View className="mb-4 flex-row items-center justify-between">
          <BusinessSwitcher />
        </View>

        <EarningsCard
          summary={summary.data}
          isLoading={summary.isLoading}
          statusFilter={statusFilter}
          onChangeStatus={setStatusFilter}
          headerRight={(
            <CollectorDropdown
              value={selectedCollector}
              onChange={setSelectedCollector}
              cashiers={cashiers.data ?? []}
              variant="card"
            />
          )}
        />

        <View className="mt-6 flex-1">
          <View className="mb-3 flex-row items-center justify-between">
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.text }}
            >
              Recent Transactions
            </Text>
            <Pressable onPress={() => router.push("/(owner)/(tabs)/history")}>
              <Text className="text-xs" style={{ color: colors.primary }}>
                See All
              </Text>
            </Pressable>
          </View>

          <FlatList
            data={transactions.data?.data ?? []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TransactionCard
                transaction={item}
                onPress={() =>
                  router.push(`/(owner)/transaction/${item.id}`)
                }
              />
            )}
            ListEmptyComponent={
              <View className="items-center py-8">
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  No transactions yet
                </Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 80 }}
          />
        </View>
      </View>

      {/* Sticky charge button */}
      <View className="absolute right-0 bottom-0 left-0 px-5 pb-3">
        <Pressable
          className="flex-row items-center justify-center gap-3 rounded-2xl py-5"
          style={{
            backgroundColor: colors.accent,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
          }}
          onPress={() => {
            useChargeStore.getState().reset();
            router.push("/(owner)/charge/amount");
          }}
        >
          <Banknote size={24} color="#1A1A1A" />
          <Text className="text-lg font-bold text-gray-900">
            Charge Customer
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
