import { View, Text, Pressable, ScrollView, Switch } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import {
  User,
  Building2,
  CreditCard,
  Users,
  Moon,
  LogOut,
  ChevronRight,
  Hash,
} from "lucide-react-native";
import { useOwnerProfile } from "@/hooks/useOwnerProfile";
import { useBusinessSwitcher } from "@/hooks/useBusinessSwitcher";
import { useSignOut } from "@/hooks/useAuth";
import { useThemeStore } from "@/hooks/useThemeMode";
import { useThemeMode } from "@/hooks/useThemeMode";
import { getColors } from "@/lib/colors";
import { useAuthStore } from "@/stores/auth.store";
import { useBusinessStore } from "@/stores/business.store";
import { useOnboardingStore } from "@/stores/onboarding.store";

export default function SettingsScreen() {
  const mode = useThemeMode();
  const colors = getColors(mode);
  const { data: owner } = useOwnerProfile();
  const { activeBusiness } = useBusinessSwitcher();
  const signOut = useSignOut();
  const toggle = useThemeStore((s) => s.toggle);

  const handleLogout = () => {
    signOut.mutate(undefined, {
      onSuccess: () => {
        useAuthStore.getState().reset();
        useBusinessStore.getState().reset();
        useOnboardingStore.getState().reset();
        router.replace("/(auth)/welcome");
      },
    });
  };

  return (
    <SafeAreaView
      className="flex-1"
      style={{ backgroundColor: colors.background }}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="px-5 pb-8 pt-4"
      >
        <Text className="mb-6 text-xl font-bold" style={{ color: colors.text }}>
          Settings
        </Text>

        {/* Account */}
        <SectionTitle title="Account" colors={colors} />
        <SettingRow
          icon={<User size={20} color={colors.textSecondary} />}
          label={owner?.fullName ?? "Profile"}
          subtitle={owner?.email ?? ""}
          colors={colors}
        />

        {/* Business */}
        <SectionTitle title="Business" colors={colors} />
        <SettingRow
          icon={<Building2 size={20} color={colors.textSecondary} />}
          label={activeBusiness?.businessName ?? "Business"}
          subtitle={activeBusiness?.businessCategory ?? ""}
          colors={colors}
        />
        {activeBusiness && (
          <SettingRow
            icon={<Hash size={20} color={colors.textSecondary} />}
            label="Business Code"
            subtitle={activeBusiness.businessCode}
            colors={colors}
          />
        )}

        {/* Payout */}
        <SectionTitle title="Payout" colors={colors} />
        <SettingRow
          icon={<CreditCard size={20} color={colors.textSecondary} />}
          label="Settlement Account"
          subtitle={activeBusiness?.settlementAccountName ?? "Not set"}
          onPress={() => router.push("/(owner)/edit-settlement")}
          colors={colors}
        />

        {/* Cashiers */}
        <SectionTitle title="Team" colors={colors} />
        <SettingRow
          icon={<Users size={20} color={colors.textSecondary} />}
          label="Manage Cashiers"
          onPress={() => router.push("/(owner)/cashier-management/")}
          colors={colors}
        />

        {/* Appearance */}
        <SectionTitle title="Appearance" colors={colors} />
        <View
          className="mb-2 flex-row items-center justify-between rounded-xl px-4 py-3"
          style={{ backgroundColor: colors.card }}
        >
          <View className="flex-row items-center gap-3">
            <Moon size={20} color={colors.textSecondary} />
            <Text className="text-sm" style={{ color: colors.text }}>
              Dark Mode
            </Text>
          </View>
          <Switch
            value={mode === "dark"}
            onValueChange={toggle}
            trackColor={{ false: colors.border, true: colors.primary }}
          />
        </View>

        {/* Logout */}
        <Pressable
          className="mt-6 flex-row items-center justify-center gap-2 rounded-xl py-4"
          style={{ backgroundColor: `${colors.danger}15` }}
          onPress={handleLogout}
        >
          <LogOut size={18} color={colors.danger} />
          <Text
            className="text-sm font-semibold"
            style={{ color: colors.danger }}
          >
            Log Out
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionTitle({ title, colors }: { title: string; colors: ReturnType<typeof getColors> }) {
  return (
    <Text
      className="mb-2 mt-4 text-xs font-semibold uppercase"
      style={{ color: colors.textSecondary }}
    >
      {title}
    </Text>
  );
}

function SettingRow({
  icon,
  label,
  subtitle,
  onPress,
  colors,
}: {
  icon: React.ReactNode;
  label: string;
  subtitle?: string | undefined;
  onPress?: (() => void) | undefined;
  colors: ReturnType<typeof getColors>;
}) {
  return (
    <Pressable
      className="mb-2 flex-row items-center rounded-xl px-4 py-3"
      style={{ backgroundColor: colors.card }}
      onPress={onPress}
      disabled={!onPress}
    >
      {icon}
      <View className="ml-3 flex-1">
        <Text className="text-sm font-medium" style={{ color: colors.text }}>
          {label}
        </Text>
        {subtitle ? (
          <Text className="text-xs" style={{ color: colors.textSecondary }}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {onPress && <ChevronRight size={16} color={colors.textSecondary} />}
    </Pressable>
  );
}
