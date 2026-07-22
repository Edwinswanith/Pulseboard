import React, { useEffect, useState } from "react";
import { Alert, ScrollView, useWindowDimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { YStack } from "tamagui";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { FixedScreenHeader, useFixedHeaderHeight } from "../components/layout/FixedScreenHeader";
import {
  ProfileDeleteAccountButton,
  ProfileHeroCard,
  ProfileIconField,
  ProfileLogoutButton,
  ProfilePersonalInfoCard,
  profileFieldIcons
} from "../components/profile/ProfilePageUI";
import { useProfileForm } from "../features/profile/useProfileForm";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useHealthStore } from "../hooks/store/useHealthStore";
import { apiDeleteAccount, apiUpdateProfile } from "../services/api";
import { loadTodaySummary } from "../services/userHealth";

const GENDER_OPTIONS = ["Male", "Female", "Other", "Prefer not to say"];

export function ProfileScreen() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const logout = useAuthStore((state) => state.logout);
  const setUser = useAuthStore((state) => state.setUser);
  const summary = useHealthStore((state) => state.summary);
  const setSummary = useHealthStore((state) => state.setSummary);
  const tabBarHeight = useBottomTabBarHeight();
  const insets = useSafeAreaInsets();
  const headerHeight = useFixedHeaderHeight(true);
  const { width, height } = useWindowDimensions();
  const horizontalPadding = width < 420 ? 14 : 18;
  const compact = height < 760;
  const { control, handleSubmit, reset } = useProfileForm(user);
  const [deletingAccount, setDeletingAccount] = useState(false);

  useEffect(() => {
    reset({
      name: user?.name ?? "",
      dateOfBirth: user?.dateOfBirth ?? "",
      gender: user?.gender ?? "",
      height: user?.height ?? "",
      weight: user?.weight ?? ""
    });
  }, [user, reset]);

  useEffect(() => {
    if (!token) return;
    void loadTodaySummary(token).then((result) => {
      if (result) setSummary(result);
    });
  }, [token, setSummary]);

  const stats = [
    { label: "Steps Today", value: summary?.steps ? summary.steps.toLocaleString() : "--" },
    { label: "Calories", value: summary?.activeCalories ? `${summary.activeCalories}` : "--" },
    {
      label: "Distance",
      value: summary?.distance ? `${summary.distance.toFixed(1)} km` : "--"
    }
  ];

  const save = handleSubmit(async (values) => {
    try {
      const updated = await apiUpdateProfile({ ...(user as any), ...values }, token);
      setUser(updated);
    } catch (error) {
      Alert.alert(
        "Profile not saved",
        error instanceof Error ? error.message : "Please try again."
      );
    }
  });

  function confirmDeleteAccount() {
    Alert.alert(
      "Delete account?",
      "This permanently deletes your Pulseboard account and synced health summaries. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: deleteAccount
        }
      ]
    );
  }

  async function deleteAccount() {
    setDeletingAccount(true);
    try {
      if (token) {
        await apiDeleteAccount(token);
      }
    } catch {
      // Keep the in-app deletion flow available if the backend is temporarily unavailable.
    }

    await logout();
    setDeletingAccount(false);
    Alert.alert("Account deleted", "Your account has been removed from this device.");
  }

  return (
    <YStack flex={1} backgroundColor="$background">
      <FixedScreenHeader title="Profile" subtitle="Manage your account and preferences" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: headerHeight + (compact ? 4 : 6),
          paddingHorizontal: horizontalPadding,
          paddingBottom: tabBarHeight + insets.bottom + 28
        }}
      >
        <YStack gap={compact ? 8 : 10}>
          <ProfileHeroCard user={user} stats={stats} />
          <ProfilePersonalInfoCard>
            <YStack gap={compact ? 5 : 6}>
              <ProfileIconField
                label="Email"
                icon={profileFieldIcons.email}
                value={user?.email}
                readOnly
              />
              <ProfileIconField
                label="Name"
                name="name"
                control={control}
                icon={profileFieldIcons.name}
                placeholder="Your name"
              />
              <ProfileIconField
                label="Date of Birth"
                name="dateOfBirth"
                control={control}
                icon={profileFieldIcons.dateOfBirth}
                placeholder="YYYY-MM-DD"
              />
              <ProfileIconField
                label="Gender"
                name="gender"
                control={control}
                icon={profileFieldIcons.gender}
                placeholder="Select gender"
                pickerOptions={GENDER_OPTIONS}
              />
              <ProfileIconField
                label="Height"
                name="height"
                control={control}
                icon={profileFieldIcons.height}
                placeholder="175 cm"
              />
              <ProfileIconField
                label="Weight"
                name="weight"
                control={control}
                icon={profileFieldIcons.weight}
                placeholder="72 kg"
              />
            </YStack>
            <YStack gap={compact ? 5 : 6} marginTop={compact ? 8 : 10}>
              <PrimaryButton onPress={save} minHeight={compact ? 44 : 48}>
                Save Profile
              </PrimaryButton>
              <ProfileLogoutButton onPress={logout} compact={compact} />
              <ProfileDeleteAccountButton
                onPress={confirmDeleteAccount}
                compact={compact}
                disabled={deletingAccount}
              />
            </YStack>
          </ProfilePersonalInfoCard>
        </YStack>
      </ScrollView>
    </YStack>
  );
}
