import { View, Text, Pressable } from "react-native";
import { PROVIDERS } from "@/constants/providers";
import type { MobileProvider } from "@/types/transaction";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  selected: MobileProvider | null;
  onSelect: (p: MobileProvider) => void;
}

export default function NetworkSelector({ selected, onSelect }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View>
      <Text className="mb-2 text-sm font-medium" style={{ color: colors.text }}>
        Mobile Network
      </Text>
      <View className="flex-row gap-3">
        {PROVIDERS.map((p) => {
          const isSelected = selected === p.id;
          return (
            <Pressable
              key={p.id}
              className="flex-1 items-center rounded-xl border py-3"
              style={{
                borderColor: isSelected ? p.color : colors.border,
                backgroundColor: isSelected
                  ? `${p.color}15`
                  : colors.card,
              }}
              onPress={() => onSelect(p.id)}
            >
              <Text
                className="text-sm font-semibold"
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
