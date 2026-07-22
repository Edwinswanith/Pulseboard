import React from "react";
import { Alert, Image, Pressable, StyleSheet, TextInput, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import {
  Calendar,
  ChevronDown,
  Flame,
  Footprints,
  Trash2,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Ruler,
  Scale,
  User,
  type LucideIcon
} from "lucide-react-native";
import { Text, XStack, YStack, type StackProps } from "tamagui";
import { UserProfile } from "../../services/types";
import { GlassCard } from "../cards/GlassCard";

const avatar = require("../../../assets/images/alex-avatar.png");

const teal = "#00afa5";
const orange = "#ff8a00";
const purple = "#8848f5";

type FieldIcon = LucideIcon;

type ProfileHeroCardProps = {
  user?: UserProfile;
  stats: { label: string; value: string }[];
};

export function ProfileHeroCard({ user, stats }: ProfileHeroCardProps) {
  const statIcons = [Footprints, Flame, MapPin];
  const statColors = [teal, orange, purple];

  return (
    <View style={styles.heroWrap}>
      <LinearGradient colors={["#dff5f3", "#edf9f8", "#f8fcfc"]} style={styles.heroGradient}>
        <View style={styles.waveOne} />
        <View style={styles.waveTwo} />
        <YStack padding="$3" gap="$2">
          <XStack alignItems="center" gap="$3">
            <View style={styles.avatarWrap}>
              <Image source={avatar} style={styles.avatar} />
              <View style={styles.editBadge}>
                <Pencil color="#ffffff" size={11} strokeWidth={2.5} />
              </View>
            </View>
            <YStack flex={1} gap={2} minWidth={0}>
              <Text color="$color" fontSize="$5" fontWeight="900" numberOfLines={1}>
                {user?.name || "Your name"}
              </Text>
              <Text color="$colorMuted" fontSize="$2" numberOfLines={1}>
                {user?.email || ""}
              </Text>
            </YStack>
          </XStack>
          <View style={styles.divider} />
          <XStack justifyContent="space-around" alignItems="center">
            {stats.map((stat, index) => {
              const Icon = statIcons[index] ?? Footprints;
              const color = statColors[index] ?? teal;
              return (
                <React.Fragment key={stat.label}>
                  {index > 0 ? <View style={styles.statDivider} /> : null}
                  <YStack alignItems="center" gap={2} flex={1}>
                    <Icon color={color} size={16} strokeWidth={2.2} />
                    <Text style={{ color }} fontSize="$4" fontWeight="900">
                      {stat.value}
                    </Text>
                    <Text color="$colorMuted" fontSize="$1" fontWeight="700" textAlign="center">
                      {stat.label}
                    </Text>
                  </YStack>
                </React.Fragment>
              );
            })}
          </XStack>
        </YStack>
      </LinearGradient>
    </View>
  );
}

type ProfileIconFieldProps<T extends FieldValues> = {
  label: string;
  name?: Path<T>;
  control?: Control<T>;
  icon: FieldIcon;
  value?: string;
  placeholder?: string;
  readOnly?: boolean;
  pickerOptions?: string[];
};

export function ProfileIconField<T extends FieldValues>({
  label,
  name,
  control,
  icon: Icon,
  value,
  placeholder,
  readOnly,
  pickerOptions
}: ProfileIconFieldProps<T>) {
  if (readOnly || !control || !name) {
    return (
      <View style={styles.fieldRow}>
        <View style={styles.iconBadge}>
          <Icon color={teal} size={18} strokeWidth={2} />
        </View>
        <YStack flex={1} minWidth={0} gap={1}>
          <Text color="$colorMuted" fontSize="$1" fontWeight="700">
            {label}
          </Text>
          <Text color="$color" fontSize="$3" fontWeight="800" numberOfLines={1}>
            {value || "--"}
          </Text>
        </YStack>
      </View>
    );
  }

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value: fieldValue, onChange, onBlur }, fieldState: { error } }) => {
        const showPicker = Boolean(pickerOptions?.length);

        const openPicker = () => {
          if (!pickerOptions?.length) return;
          Alert.alert(label, "Choose an option", [
            ...pickerOptions.map((option) => ({
              text: option,
              onPress: () => onChange(option)
            })),
            { text: "Cancel", style: "cancel" }
          ]);
        };

        return (
          <YStack gap={2} flexShrink={0}>
            <Pressable
              onPress={showPicker ? openPicker : undefined}
              disabled={!showPicker}
              style={[styles.fieldRow, error && styles.fieldRowError]}
            >
              <View style={styles.iconBadge}>
                <Icon color={teal} size={18} strokeWidth={2} />
              </View>
              <YStack flex={1} minWidth={0} gap={1}>
                <Text color="$colorMuted" fontSize="$1" fontWeight="700">
                  {label}
                </Text>
                {showPicker ? (
                  <XStack alignItems="center" justifyContent="space-between" gap="$2">
                    <Text color="$color" fontSize="$3" fontWeight="800" numberOfLines={1} flex={1}>
                      {fieldValue || placeholder || "Select"}
                    </Text>
                    <ChevronDown color="#94a3b8" size={18} />
                  </XStack>
                ) : (
                  <TextInput
                    value={fieldValue}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    placeholder={placeholder ?? label}
                    placeholderTextColor="#94a3b8"
                    style={styles.fieldInput}
                  />
                )}
              </YStack>
            </Pressable>
            {error ? (
              <Text color="$danger" fontSize="$1" paddingLeft={52}>
                {error.message}
              </Text>
            ) : null}
          </YStack>
        );
      }}
    />
  );
}

export function ProfilePersonalInfoCard({
  children,
  ...rest
}: { children: React.ReactNode } & StackProps) {
  return (
    <GlassCard padding="$2" {...rest}>
      <YStack gap="$2">{children}</YStack>
    </GlassCard>
  );
}

export function ProfileLogoutButton({
  onPress,
  compact
}: {
  onPress: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.logoutButton, compact && styles.logoutButtonCompact]}
      accessibilityRole="button"
    >
      <LogOut color="#ef4444" size={18} />
      <Text color="#ef4444" fontSize="$3" fontWeight="800">
        Log out
      </Text>
    </Pressable>
  );
}

export function ProfileDeleteAccountButton({
  onPress,
  compact,
  disabled
}: {
  onPress: () => void;
  compact?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.deleteButton,
        compact && styles.logoutButtonCompact,
        disabled && styles.disabledButton
      ]}
      accessibilityRole="button"
      accessibilityLabel="Delete account"
    >
      <Trash2 color="#ffffff" size={18} />
      <Text color="#ffffff" fontSize="$3" fontWeight="900">
        Delete Account
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  heroWrap: {
    borderRadius: 22,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(0, 175, 165, 0.12)"
  },
  heroGradient: {
    borderRadius: 22,
    overflow: "hidden"
  },
  waveOne: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(0, 175, 165, 0.08)",
    top: -70,
    right: -40
  },
  waveTwo: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(19, 213, 201, 0.1)",
    bottom: -30,
    left: -20
  },
  avatarWrap: {
    position: "relative"
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: "#ffffff"
  },
  editBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: teal,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#ffffff"
  },
  divider: {
    height: 1,
    backgroundColor: "rgba(0, 175, 165, 0.12)"
  },
  statDivider: {
    width: 1,
    height: 34,
    backgroundColor: "rgba(0, 175, 165, 0.12)"
  },
  fieldRow: {
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(0, 175, 165, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 0
  },
  fieldRowError: {
    borderColor: "#dc2626"
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0, 175, 165, 0.1)",
    alignItems: "center",
    justifyContent: "center"
  },
  fieldInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
    paddingVertical: 0
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#ffffff",
    borderRadius: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#fecdd3",
    flexShrink: 0
  },
  logoutButtonCompact: {
    paddingVertical: 10
  },
  deleteButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#dc2626",
    borderRadius: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#b91c1c",
    flexShrink: 0
  },
  disabledButton: {
    opacity: 0.55
  }
});

export const profileFieldIcons = {
  email: Mail,
  name: User,
  dateOfBirth: Calendar,
  gender: User,
  height: Ruler,
  weight: Scale
} as const;
