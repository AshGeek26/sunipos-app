import { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { ChevronDown, Building2 } from "lucide-react-native";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function BusinessSwitcher() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { businesses, activeBusiness, setActiveBusinessId } =
    useBusinessSwitcher();
  const [open, setOpen] = useState(false);

  if (businesses.length <= 1) {
    return (
      <View className="flex-row items-center gap-2">
        <Building2 size={18} color={colors.textSecondary} />
        <Text className="text-sm font-medium" style={{ color: colors.text }}>
          {activeBusiness?.businessName ?? "My Business"}
        </Text>
      </View>
    );
  }

  return (
    <View>
      <Pressable
        className="flex-row items-center gap-2"
        onPress={() => setOpen(!open)}
      >
        <Building2 size={18} color={colors.textSecondary} />
        <Text className="text-sm font-medium" style={{ color: colors.text }}>
          {activeBusiness?.businessName ?? "Select Business"}
        </Text>
        <ChevronDown size={16} color={colors.textSecondary} />
      </Pressable>

      {open && (
        <View
          className="absolute left-0 top-8 z-50 min-w-48 rounded-xl border shadow-lg"
          style={{
            backgroundColor: colors.card,
            borderColor: colors.border,
          }}
        >
          {businesses.map((b) => (
            <Pressable
              key={b.id}
              className="border-b px-4 py-3"
              style={{ borderColor: colors.border }}
              onPress={() => {
                setActiveBusinessId(b.id);
                setOpen(false);
              }}
            >
              <Text
                className="text-sm"
                style={{
                  color:
                    b.id === activeBusiness?.id
                      ? colors.primary
                      : colors.text,
                  fontWeight: b.id === activeBusiness?.id ? "600" : "400",
                }}
              >
                {b.businessName}
              </Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
