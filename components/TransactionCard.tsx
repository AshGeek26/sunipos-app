import { View, Text, Pressable } from "react-native";
import { CheckCircle, XCircle, Clock } from "lucide-react-native";
import type { Transaction } from "@/types/transaction";
import { formatCurrency, formatTime } from "@/lib/format";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  transaction: Transaction;
  onPress: () => void;
  collectorLabel?: string | undefined;
}

const statusConfig = {
  success: { icon: CheckCircle, color: "#4CAF50", label: "Success" },
  failed: { icon: XCircle, color: "#EF4444", label: "Failed" },
  pending: { icon: Clock, color: "#F59E0B", label: "Pending" },
} as const;

export default function TransactionCard({ transaction, onPress, collectorLabel }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const config = statusConfig[transaction.status];
  const Icon = config.icon;

  return (
    <Pressable
      className="mb-2 flex-row items-center rounded-xl px-4 py-3"
      style={{ backgroundColor: colors.card }}
      onPress={onPress}
    >
      <Icon size={20} color={config.color} />
      <View className="ml-3 flex-1">
        <Text className="text-sm font-medium" style={{ color: colors.text }}>
          {transaction.customerPhone ?? "Customer"}
        </Text>
        <Text className="text-xs" style={{ color: colors.textSecondary }}>
          {formatTime(transaction.createdAt)}
        </Text>
        {collectorLabel && (
          <Text className="text-xs" style={{ color: colors.textSecondary }}>
            {collectorLabel}
          </Text>
        )}
      </View>
      <View className="items-end">
        <Text className="text-sm font-semibold" style={{ color: colors.text }}>
          {formatCurrency(transaction.amountPesewas)}
        </Text>
        <Text className="text-xs" style={{ color: config.color }}>
          {config.label}
        </Text>
      </View>
    </Pressable>
  );
}
