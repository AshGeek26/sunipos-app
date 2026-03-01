import { View, Text } from "react-native";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

interface Props {
  currentStep: number;
  totalSteps: number;
}

export default function StepIndicator({ currentStep, totalSteps }: Props) {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <View className="mb-6 flex-row items-center justify-center gap-2">
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isComplete = step < currentStep;
        return (
          <View key={step} className="items-center">
            <View
              className="h-8 w-8 items-center justify-center rounded-full"
              style={{
                backgroundColor: isActive || isComplete
                  ? colors.primary
                  : colors.card,
              }}
            >
              <Text
                className="text-sm font-bold"
                style={{
                  color: isActive || isComplete ? "#fff" : colors.textSecondary,
                }}
              >
                {step}
              </Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}
