import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export type StatusFilter = "all" | "success" | "pending" | "failed";

interface Props {
  value: StatusFilter;
  onChange: (value: StatusFilter) => void;
}

const OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All Status" },
  { id: "success", label: "Completed" },
  { id: "pending", label: "Pending" },
  { id: "failed", label: "Failed" },
];

export default function StatusDropdown({ value, onChange }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const [open, setOpen] = useState(false);

  const currentLabel = useMemo(
    () => OPTIONS.find((o) => o.id === value)?.label ?? "All Status",
    [value],
  );

  return (
    <View style={{ position: "relative", minWidth: 132 }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={{
          height: 34,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.card,
          paddingHorizontal: 10,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "600", color: colors.text }}>
          {currentLabel}
        </Text>
        <ChevronDown size={16} color={colors.textSecondary} />
      </Pressable>

      {open && (
        <View
          style={{
            position: "absolute",
            top: 38,
            right: 0,
            zIndex: 20,
            minWidth: 152,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            overflow: "hidden",
          }}
        >
          {OPTIONS.map((opt) => {
            const active = opt.id === value;
            return (
              <Pressable
                key={opt.id}
                onPress={() => {
                  onChange(opt.id);
                  setOpen(false);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  backgroundColor: active ? `${colors.primary}18` : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: active ? "700" : "500",
                    color: active ? colors.primary : colors.text,
                  }}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

