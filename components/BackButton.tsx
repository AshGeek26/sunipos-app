import { Platform, Pressable, Text } from "react-native";
import { router } from "expo-router";
import { ArrowLeft, ChevronLeft } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  label?: string;
  onPress?: () => void;
}

export default function BackButton({ label, onPress }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const Icon = Platform.OS === "ios" ? ChevronLeft : ArrowLeft;

  return (
    <Pressable
      onPress={onPress ?? (() => router.back())}
      className="mb-2 flex-row items-center gap-1 self-start py-1"
    >
      <Icon size={20} color={colors.textSecondary} />
      {label !== undefined && (
        <Text className="text-sm" style={{ color: colors.textSecondary }}>
          {label}
        </Text>
      )}
    </Pressable>
  );
}
