import { View, ActivityIndicator, Text } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  message?: string | undefined;
}

export default function LoadingOverlay({ message }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View className="absolute inset-0 z-50 items-center justify-center bg-black/40">
      <View
        className="items-center rounded-2xl px-8 py-6"
        style={{ backgroundColor: colors.card }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        {message && (
          <Text
            className="mt-3 text-sm"
            style={{ color: colors.textSecondary }}
          >
            {message}
          </Text>
        )}
      </View>
    </View>
  );
}
