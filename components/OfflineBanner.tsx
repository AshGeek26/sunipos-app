import { View, Text } from "react-native";
import { WifiOff } from "lucide-react-native";

export default function OfflineBanner() {
  return (
    <View className="bg-danger flex-row items-center justify-center px-4 py-2">
      <WifiOff size={16} color="#fff" />
      <Text className="ml-2 text-sm font-medium text-white">
        No internet connection
      </Text>
    </View>
  );
}
