import { FlatList, View, Text, ActivityIndicator } from "react-native";
import TransactionCard from "./TransactionCard";
import type { Transaction } from "@/types/transaction";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  transactions: Transaction[];
  isLoading: boolean;
  onLoadMore: () => void;
  hasMore: boolean;
  onPressItem: (txn: Transaction) => void;
  getCollectorLabel?: ((txn: Transaction) => string | undefined) | undefined;
}

export default function TransactionList({
  transactions,
  isLoading,
  onLoadMore,
  hasMore,
  onPressItem,
  getCollectorLabel,
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <FlatList
      data={transactions}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <TransactionCard
          transaction={item}
          onPress={() => onPressItem(item)}
          collectorLabel={getCollectorLabel?.(item)}
        />
      )}
      onEndReached={() => {
        if (hasMore && !isLoading) onLoadMore();
      }}
      onEndReachedThreshold={0.3}
      ListFooterComponent={
        isLoading ? (
          <ActivityIndicator className="py-4" color={colors.primary} />
        ) : null
      }
      ListEmptyComponent={
        !isLoading ? (
          <View className="items-center py-12">
            <Text
              className="text-sm"
              style={{ color: colors.textSecondary }}
            >
              No transactions found
            </Text>
          </View>
        ) : null
      }
      showsVerticalScrollIndicator={false}
    />
  );
}
