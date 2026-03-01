import { View, Text } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  value: string;
}

export default function AmountDisplay({ value }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  const display = value || "0";

  return (
    <View className="items-center py-8">
      <Text className="text-sm font-medium" style={{ color: colors.textSecondary }}>
        Amount (GHS)
      </Text>
      <Text
        className="mt-1 text-5xl font-bold"
        style={{ color: colors.text }}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {display}
      </Text>
    </View>
  );
}
