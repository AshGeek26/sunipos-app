import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import Toast from "react-native-toast-message";
import { Eye, EyeOff } from "lucide-react-native";
import BackButton from "@/components/BackButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useCashiers } from "@/hooks/useCashiers";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";

export default function EditCashierScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { id } = useLocalSearchParams<{ id: string }>();
  const { activeBusinessId } = useBusinessSwitcher();
  const { cashiers, updateCashier, resetPassword, deleteCashier } =
    useCashiers(activeBusinessId ?? "");

  const cashier = cashiers.data?.find((c) => c.id === id);

  const [username, setUsername] = useState(cashier?.username ?? "");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const usernameChanged =
    username.trim().length >= 3 && username.trim() !== cashier?.username;
  const passwordValid = newPassword.length >= 8;

  const handleUpdateUsername = () => {
    if (!id) return;
    updateCashier.mutate(
      { staffId: id, data: { username: username.trim() } },
      {
        onSuccess: () => {
          Toast.show({ type: "success", text1: "Username updated" });
          router.back();
        },
        onError: (err) => {
          Toast.show({ type: "error", text1: "Failed", text2: err.message });
        },
      },
    );
  };

  const handleResetPassword = () => {
    if (!id) return;
    resetPassword.mutate(
      { staffId: id, data: { newPassword } },
      {
        onSuccess: () => {
          Toast.show({ type: "success", text1: "Password reset" });
          setNewPassword("");
        },
        onError: (err) => {
          Toast.show({ type: "error", text1: "Failed", text2: err.message });
        },
      },
    );
  };

  const handleDelete = () => {
    if (!id) return;
    deleteCashier.mutate(id, {
      onSuccess: () => {
        setShowDeleteDialog(false);
        Toast.show({ type: "success", text1: "Cashier removed" });
        router.back();
      },
      onError: (err) => {
        Toast.show({ type: "error", text1: "Failed", text2: err.message });
      },
    });
  };

  if (!cashier) {
    return (
      <SafeAreaView
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
      >
        <ActivityIndicator color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <View className="flex-1 px-5 pt-4">
          <BackButton />

          <Text
            className="mb-6 text-xl font-bold"
            style={{ color: colors.text }}
          >
            Edit Cashier
          </Text>

          {/* Username */}
          <View className="mb-6">
            <Text
              className="mb-1 text-sm font-medium"
              style={{ color: colors.text }}
            >
              Username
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
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Pressable
              className="mt-3 items-center rounded-xl px-6 py-3"
              style={{
                backgroundColor: usernameChanged
                  ? colors.primary
                  : colors.border,
              }}
              onPress={handleUpdateUsername}
              disabled={!usernameChanged || updateCashier.isPending}
            >
              {updateCashier.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm font-semibold text-white">Save</Text>
              )}
            </Pressable>
          </View>

          {/* Reset Password */}
          <View className="mb-6">
            <Text
              className="mb-1 text-sm font-medium"
              style={{ color: colors.text }}
            >
              Reset Password
            </Text>
            <View className="relative">
              <TextInput
                className="rounded-xl border px-4 pr-12"
                style={{
                  height: 56,
                  fontSize: 16,
                  borderColor: colors.border,
                  color: colors.text,
                  backgroundColor: colors.card,
                }}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Min. 8 characters"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry={!showPassword}
              />
              <Pressable
                className="absolute right-4 top-0 bottom-0 justify-center"
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} color={colors.textSecondary} />
                ) : (
                  <Eye size={20} color={colors.textSecondary} />
                )}
              </Pressable>
            </View>
            <Pressable
              className="mt-3 items-center rounded-xl px-6 py-3"
              style={{
                backgroundColor: passwordValid
                  ? colors.primary
                  : colors.border,
              }}
              onPress={handleResetPassword}
              disabled={!passwordValid || resetPassword.isPending}
            >
              {resetPassword.isPending ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-sm font-semibold text-white">
                  Reset Password
                </Text>
              )}
            </Pressable>
          </View>

          {/* Delete */}
          <Pressable
            className="mt-auto mb-4 items-center rounded-xl py-4"
            style={{ backgroundColor: `${colors.danger}15` }}
            onPress={() => setShowDeleteDialog(true)}
          >
            <Text
              className="text-sm font-semibold"
              style={{ color: colors.danger }}
            >
              Delete Cashier
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <ConfirmDialog
        visible={showDeleteDialog}
        title="Remove Cashier"
        message="This cashier will no longer be able to log in or charge customers."
        confirmLabel="Remove"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </SafeAreaView>
  );
}
