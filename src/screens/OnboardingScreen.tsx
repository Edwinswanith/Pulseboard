import React from "react";
import { Alert } from "react-native";
import { YStack } from "tamagui";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { GlassCard } from "../components/cards/GlassCard";
import { FormField } from "../components/forms/FormField";
import { AuthScreenLayout } from "../components/layout/AuthScreenLayout";
import { useOnboardingForm } from "../features/onboarding/useOnboardingForm";
import { apiUpdateProfile } from "../services/api";
import { useAuthStore } from "../hooks/store/useAuthStore";

export function OnboardingScreen() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.token);
  const setUser = useAuthStore((state) => state.setUser);
  const completeSetup = useAuthStore((state) => state.completeSetup);
  const { control, handleSubmit } = useOnboardingForm(user);

  const submit = handleSubmit(async (values) => {
    try {
      const updated = await apiUpdateProfile(
        {
          id: user?.id,
          email: user?.email ?? "",
          ...values,
          onboardingComplete: true
        },
        token
      );
      setUser(updated);
      await completeSetup();
    } catch (error) {
      Alert.alert(
        "Profile not saved",
        error instanceof Error ? error.message : "Please try again."
      );
    }
  });

  return (
    <AuthScreenLayout title="Set up your profile">
      <GlassCard>
        <YStack gap="$2">
          <FormField label="Name" name="name" control={control} placeholder="Your name" />
          <FormField
            label="Date of birth"
            name="dateOfBirth"
            control={control}
            placeholder="YYYY-MM-DD"
          />
          <FormField label="Gender" name="gender" control={control} placeholder="Optional" />
          <FormField label="Height" name="height" control={control} placeholder="175 cm" />
          <FormField label="Weight" name="weight" control={control} placeholder="72 kg" />
          <PrimaryButton onPress={submit}>Continue</PrimaryButton>
        </YStack>
      </GlassCard>
    </AuthScreenLayout>
  );
}
