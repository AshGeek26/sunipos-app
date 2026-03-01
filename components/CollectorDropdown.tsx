import { useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { ChevronDown } from "lucide-react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import type { Cashier } from "@/types/cashier";

interface Props {
  value: string;
  onChange: (value: string) => void;
  cashiers: Cashier[];
  variant?: "default" | "card";
}

export default function CollectorDropdown({
  value,
  onChange,
  cashiers,
  variant = "default",
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const [open, setOpen] = useState(false);

  const options = useMemo(
    () => [
      { id: "all", label: "All" },
      { id: "owner", label: "Main" },
      ...cashiers.map((c) => ({ id: c.id, label: c.username })),
    ],
    [cashiers],
  );

  const currentLabel = useMemo(
    () => options.find((o) => o.id === value)?.label ?? "All",
    [options, value],
  );

  return (
    <View style={{ position: "relative", minWidth: 146 }}>
      <Pressable
        onPress={() => setOpen((v) => !v)}
        style={{
          height: 32,
          borderRadius: 10,
          borderWidth: 1,
          borderColor: variant === "card" ? "rgba(255,255,255,0.18)" : colors.border,
          backgroundColor: variant === "card" ? "rgba(255,255,255,0.08)" : colors.card,
          paddingHorizontal: 9,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontSize: 11,
            fontWeight: "700",
            color: variant === "card" ? "#F8FAFC" : colors.text,
          }}
        >
          Cashier: {currentLabel}
        </Text>
        <ChevronDown size={16} color={variant === "card" ? "#CBD5E1" : colors.textSecondary} />
      </Pressable>

      {open && (
        <View
          style={{
            position: "absolute",
            top: 38,
            right: 0,
            zIndex: 20,
            minWidth: 178,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            overflow: "hidden",
          }}
        >
          {options.map((opt) => {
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
                  paddingVertical: 9,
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
