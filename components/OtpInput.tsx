import { useRef, useCallback } from "react";
import { View, TextInput } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  length?: number | undefined;
  value: string[];
  onChange: (digits: string[]) => void;
}

export default function OtpInput({ length = 6, value, onChange }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const refs = useRef<(TextInput | null)[]>([]);

  const handleChange = useCallback(
    (text: string, index: number) => {
      const newDigits = [...value];
      if (text.length === length) {
        const chars = text.split("").slice(0, length);
        onChange(chars);
        refs.current[length - 1]?.focus();
        return;
      }
      newDigits[index] = text.slice(-1);
      onChange(newDigits);
      if (text && index < length - 1) {
        refs.current[index + 1]?.focus();
      }
    },
    [value, onChange, length],
  );

  const handleKeyPress = useCallback(
    (key: string, index: number) => {
      if (key === "Backspace" && !value[index] && index > 0) {
        const newDigits = [...value];
        newDigits[index - 1] = "";
        onChange(newDigits);
        refs.current[index - 1]?.focus();
      }
    },
    [value, onChange],
  );

  return (
    <View className="flex-row justify-center gap-3">
      {Array.from({ length }, (_, i) => (
        <TextInput
          key={i}
          ref={(ref) => {
            refs.current[i] = ref;
          }}
          className="h-14 w-12 rounded-xl border text-center text-xl font-bold"
          style={{
            borderColor: value[i] ? colors.primary : colors.border,
            color: colors.text,
            backgroundColor: colors.card,
          }}
          value={value[i] ?? ""}
          onChangeText={(text) => handleChange(text, i)}
          onKeyPress={({ nativeEvent }) => handleKeyPress(nativeEvent.key, i)}
          keyboardType="number-pad"
          maxLength={i === 0 ? length : 1}
          selectTextOnFocus
        />
      ))}
    </View>
  );
}
