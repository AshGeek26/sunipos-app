import { View, Text, Pressable, FlatList, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Plus, User, ChevronRight } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCashiers } from "@/hooks/useCashiers";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function CashierManagementScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { activeBusiness, activeBusinessId } = useBusinessSwitcher();
  const { cashiers } = useCashiers(activeBusinessId ?? "");

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <View className="flex-1 px-5 pt-4">
        <View className="mb-4 flex-row items-center justify-between">
          <BackButton />
          <Pressable
            className="flex-row items-center gap-1"
            onPress={() => router.push("/(owner)/cashier-management/create")}
          >
            <Plus size={18} color={colors.primary} />
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.primary }}
            >
              Add
            </Text>
          </Pressable>
        </View>

        <Text className="mb-1 text-xl font-bold" style={{ color: colors.text }}>
          Cashiers
        </Text>

        {activeBusiness && (
          <Text className="mb-4 text-xs" style={{ color: colors.textSecondary }}>
            Business code:{" "}
            <Text className="font-bold" style={{ color: colors.accent }}>
              {activeBusiness.businessCode}
            </Text>
          </Text>
        )}

        <FlatList
          data={cashiers.data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Pressable
              className="mb-2 flex-row items-center rounded-xl px-4 py-3"
              style={{ backgroundColor: colors.card }}
              onPress={() =>
                router.push(`/(owner)/cashier-management/${item.id}`)
              }
            >
              <User size={20} color={colors.textSecondary} />
              <View className="ml-3 flex-1">
                <Text
                  className="text-sm font-medium"
                  style={{ color: colors.text }}
                >
                  {item.username}
                </Text>
                <Text
                  className="text-xs"
                  style={{
                    color: item.isActive ? colors.success : colors.danger,
                  }}
                >
                  {item.isActive ? "Active" : "Inactive"}
                </Text>
              </View>
              <ChevronRight size={16} color={colors.textSecondary} />
            </Pressable>
          )}
          ListEmptyComponent={
            cashiers.isLoading ? (
              <ActivityIndicator className="py-8" color={colors.primary} />
            ) : (
              <View className="items-center py-12">
                <Text
                  className="text-sm"
                  style={{ color: colors.textSecondary }}
                >
                  No cashiers yet
                </Text>
              </View>
            )
          }
        />
      </View>
    </SafeAreaView>
  );
}
