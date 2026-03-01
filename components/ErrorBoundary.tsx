import { Component, type ReactNode } from "react";
import { View, Text, Pressable } from "react-native";
import { AlertTriangle } from "lucide-react-native";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <View className="flex-1 items-center justify-center bg-surface-dark px-6">
          <AlertTriangle size={48} color="#EF4444" />
          <Text className="mt-4 text-lg font-bold text-white">
            Something went wrong
          </Text>
          <Pressable
            className="mt-4 rounded-xl bg-primary-500 px-6 py-3"
            onPress={() => this.setState({ hasError: false })}
          >
            <Text className="text-sm font-semibold text-white">Try Again</Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
