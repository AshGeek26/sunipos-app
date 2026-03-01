import { View, Text, TextInput } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  value: string;
  onChangeText: (v: string) => void;
}

export default function GhanaCardInput({ value, onChangeText }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  const handleChange = (text: string) => {
    // Strip everything except letters and digits
    const raw = text.replace(/[^A-Z0-9]/gi, "").toUpperCase();

    // Auto-format: GHA-XXXXXXXXX-X
    let formatted = "";
    for (let i = 0; i < raw.length && i < 13; i++) {
      if (i === 3 || i === 12) formatted += "-";
      formatted += raw[i];
    }

    onChangeText(formatted);
  };

  return (
    <View>
      <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
        Ghana Card Number
      </Text>
      <TextInput
        className="rounded-xl border px-4"
        style={{
          height: 56,
          fontSize: 16,
          borderColor: colors.border,
          color: colors.text,
          backgroundColor: colors.card,
        }}
        value={value}
        onChangeText={handleChange}
        placeholder="GHA-XXXXXXXXX-X"
        placeholderTextColor={colors.textSecondary}
        autoCapitalize="characters"
        maxLength={15}
      />
    </View>
  );
}
