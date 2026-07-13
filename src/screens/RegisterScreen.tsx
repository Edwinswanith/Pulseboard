import React, { useState } from "react";
import { Alert, Pressable } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { WebLegalLinks } from "../components/auth/WebLegalLinks";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { AuthTextField } from "../components/forms/AuthTextField";
import { AuthScreenLayout } from "../components/layout/AuthScreenLayout";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useRegisterForm } from "../features/auth/useRegisterForm";
import { AuthStackParamList } from "../navigation/types";
import { apiRegister } from "../services/api";

export function RegisterScreen() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Register">>();
  const { control, handleSubmit } = useRegisterForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = handleSubmit(async ({ email, password }) => {
    setIsSubmitting(true);
    try {
      const result = await apiRegister(email, password);
      await setAuth(result.token, result.user);
    } catch (error) {
      Alert.alert(
        "Registration failed",
        error instanceof Error ? error.message : "Try another email."
      );
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <AuthScreenLayout
      title="Create your account"
      footer={
        <>
          <PrimaryButton
            onPress={submit}
            disabled={isSubmitting}
            borderRadius="$full"
            minHeight={56}
            marginBottom="$3"
          >
            {isSubmitting ? "Creating..." : "Create Account"}
          </PrimaryButton>
          <XStack justifyContent="center" alignItems="center" gap="$2">
            <Text color="#475569" fontSize="$3">
              Already have an account?
            </Text>
            <Pressable onPress={() => navigation.navigate("Login")}>
              <Text color="#00958f" fontSize="$3" fontWeight="900">
                Sign In
              </Text>
            </Pressable>
          </XStack>
          <WebLegalLinks />
        </>
      }
    >
      <YStack gap="$2">
        <AuthTextField label="Email address" name="email" control={control} type="email" />
        <AuthTextField label="Password" name="password" control={control} type="password" />
      </YStack>
    </AuthScreenLayout>
  );
}
