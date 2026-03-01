import { View, Text, Pressable } from "react-native";
import { Delete } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  value: string;
  onChange: (v: string) => void;
  maxAmount?: number | undefined;
}

const KEYS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  [".", "0", "del"],
];

export default function AmountKeypad({ value, onChange, maxAmount = 50000 }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  const handlePress = (key: string) => {
    if (key === "del") {
      onChange(value.slice(0, -1));
      return;
    }

    if (key === ".") {
      if (value.includes(".")) return;
      onChange(value + ".");
      return;
    }

    const next = value + key;
    // Limit to 2 decimal places
    const parts = next.split(".");
    if (parts[1] && parts[1].length > 2) return;
    // Limit max amount
    const num = parseFloat(next);
    if (num > maxAmount) return;

    onChange(next);
  };

  return (
    <View className="gap-3">
      {KEYS.map((row, ri) => (
        <View key={ri} className="flex-row gap-3">
          {row.map((key) => (
            <Pressable
              key={key}
              className="flex-1 items-center justify-center rounded-xl py-4"
              style={{ backgroundColor: colors.card }}
              onPress={() => handlePress(key)}
            >
              {key === "del" ? (
                <Delete size={24} color={colors.text} />
              ) : (
                <Text
                  className="text-xl font-semibold"
                  style={{ color: colors.text }}
                >
                  {key}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}
