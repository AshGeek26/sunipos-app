import { View, Text, Pressable, Modal } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string | undefined;
  onConfirm: () => void;
  onCancel: () => void;
  destructive?: boolean | undefined;
}

export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "Confirm",
  onConfirm,
  onCancel,
  destructive,
}: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <Pressable
        className="flex-1 items-center justify-center bg-black/50 px-6"
        onPress={onCancel}
      >
        <Pressable
          className="w-full rounded-2xl p-5"
          style={{ backgroundColor: colors.card }}
          onPress={(e) => e.stopPropagation()}
        >
          <Text className="text-lg font-bold" style={{ color: colors.text }}>
            {title}
          </Text>
          <Text
            className="mt-2 text-sm"
            style={{ color: colors.textSecondary }}
          >
            {message}
          </Text>

          <View className="mt-5 flex-row gap-3">
            <Pressable
              className="flex-1 items-center rounded-xl border py-3"
              style={{ borderColor: colors.border }}
              onPress={onCancel}
            >
              <Text
                className="text-sm font-semibold"
                style={{ color: colors.text }}
              >
                Cancel
              </Text>
            </Pressable>

            <Pressable
              className="flex-1 items-center rounded-xl py-3"
              style={{
                backgroundColor: destructive ? colors.danger : colors.primary,
              }}
              onPress={onConfirm}
            >
              <Text className="text-sm font-semibold text-white">
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
