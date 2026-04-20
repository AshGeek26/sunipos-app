import { View, Text, Pressable, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Banknote, Building2, LogOut } from "lucide-react-native";
import EarningsCard from "@/components/EarningsCard";
import TransactionCard from "@/components/TransactionCard";
import { useSignOut } from "@/hooks/useAuth";
import { useCashierProfile } from "@/hooks/useCashierProfile";
import { useCashierSummary } from "@/hooks/useCashierSummary";
import { useCashierTransactions } from "@/hooks/useCashierTransactions";
import { useRefreshOnFocus } from "@/hooks/useRefreshOnFocus";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useAuthStore } from "@/stores/auth.store";
import { useChargeStore } from "@/stores/charge.store";

export default function CashierDashboard() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { data: profile } = useCashierProfile();
  const signOut = useSignOut();
  const summary = useCashierSummary("today");
  const transactions = useCashierTransactions({ limit: 5, period: "today" });

  const handleLogout = () => {
    signOut.mutate(undefined, {
      onSuccess: () => {
        useAuthStore.getState().reset();
        router.replace("/(auth)/welcome");
      },
    });
  };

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
          <View className="flex-row items-center gap-2">
            <Building2 size={18} color={colors.textSecondary} />
            <Text className="text-sm font-medium" style={{ color: colors.text }}>
              {profile?.business.businessName ?? ""}
            </Text>
          </View>
          <Pressable className="p-2" onPress={handleLogout}>
            <LogOut size={20} color={colors.danger} />
          </Pressable>
        </View>

        {profile && (
          <Text className="mb-4 text-sm" style={{ color: colors.textSecondary }}>
            Logged in as{" "}
            <Text className="font-semibold" style={{ color: colors.text }}>
              {profile.staff.username}
            </Text>
          </Text>
        )}

        <EarningsCard summary={summary.data} isLoading={summary.isLoading} />

        <View className="mt-6 flex-1">
          <Text
            className="mb-3 text-sm font-semibold"
            style={{ color: colors.text }}
          >
            Recent Transactions
          </Text>

          <FlatList
            data={transactions.data?.data ?? []}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TransactionCard
                transaction={item}
                onPress={() =>
                  router.push(`/(cashier)/transaction/${item.id}`)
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
            router.push("/(cashier)/charge/amount");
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
