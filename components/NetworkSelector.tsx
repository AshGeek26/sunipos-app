import { View, Text, Pressable } from "react-native";
import { PROVIDERS } from "@/constants/providers";
import type { MobileProvider } from "@/types/transaction";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  selected: MobileProvider | null;
  onSelect: (p: MobileProvider) => void;
  label?: string | undefined;
}

export default function NetworkSelector({
  selected,
  onSelect,
  label = "Confirm network",
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View>
      <Text className="mb-2 text-xs font-medium" style={{ color: colors.textSecondary }}>
        {label}
      </Text>
      <View className="flex-row gap-2">
        {PROVIDERS.map((p) => {
          const isSelected = selected === p.id;
          return (
            <Pressable
              key={p.id}
              className="items-center rounded-full border px-3 py-2"
              style={{
                borderColor: isSelected ? p.color : colors.border,
                backgroundColor: isSelected
                  ? `${p.color}15`
                  : colors.card,
              }}
              onPress={() => onSelect(p.id)}
            >
              <Text
                className="text-xs font-semibold"
                style={{ color: isSelected ? p.color : colors.textSecondary }}
              >
                {p.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
