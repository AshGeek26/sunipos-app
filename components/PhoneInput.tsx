import { View, Text, TextInput } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  value: string;
  onChangeText: (v: string) => void;
  label?: string | undefined;
}

export default function PhoneInput({
  value,
  onChangeText,
  label = "Phone Number",
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View>
      <Text className="mb-1 text-sm font-medium" style={{ color: colors.text }}>
        {label}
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
        onChangeText={onChangeText}
        placeholder="024 123 4567"
        placeholderTextColor={colors.textSecondary}
        keyboardType="phone-pad"
        maxLength={10}
      />
    </View>
  );
}
