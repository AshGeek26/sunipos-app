import { View, Text, ActivityIndicator } from "react-native";

export default function SplashScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-primary-500">
      <Text className="text-4xl font-bold text-white">SuniPOS</Text>
      <ActivityIndicator className="mt-4" color="#FFB300" size="large" />
    </View>
  );
}
