import { Stack } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function AuthLayout() {
  const mode = useThemeMode();
  const colors = getColors(mode);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
        }}
      />
    </SafeAreaView>
  );
}
