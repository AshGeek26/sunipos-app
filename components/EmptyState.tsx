import { View, Text } from "react-native";
import { Inbox } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  message?: string | undefined;
}

export default function EmptyState({ message = "Nothing here yet" }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View className="items-center py-16">
      <Inbox size={48} color={colors.textSecondary} />
      <Text
        className="mt-3 text-sm"
        style={{ color: colors.textSecondary }}
      >
        {message}
      </Text>
    </View>
  );
}
