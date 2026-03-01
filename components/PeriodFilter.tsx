import { View, Text, Pressable } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

type Period = "today" | "week" | "month" | "all";

interface Props {
  selected: Period;
  onSelect: (p: Period) => void;
}

const PERIODS: { id: Period; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "week", label: "Week" },
  { id: "month", label: "Month" },
  { id: "all", label: "All" },
];

export default function PeriodFilter({ selected, onSelect }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View className="flex-row gap-2">
      {PERIODS.map((p) => {
        const isActive = selected === p.id;
        return (
          <Pressable
            key={p.id}
            className="rounded-lg px-4 py-2"
            style={{
              backgroundColor: isActive ? colors.primary : colors.card,
            }}
            onPress={() => onSelect(p.id)}
          >
            <Text
              className="text-xs font-semibold"
              style={{
                color: isActive ? "#fff" : colors.textSecondary,
              }}
            >
              {p.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
