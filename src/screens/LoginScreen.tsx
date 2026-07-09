import React, { useState } from "react";
import { Alert, Pressable } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { AuthTextField } from "../components/forms/AuthTextField";
import { AuthScreenLayout } from "../components/layout/AuthScreenLayout";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useLoginForm } from "../features/auth/useLoginForm";
import { AuthStackParamList } from "../navigation/types";
import { apiLogin } from "../services/api";

export function LoginScreen() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Login">>();
  const { control, handleSubmit } = useLoginForm();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = handleSubmit(async ({ email, password }) => {
    setIsSubmitting(true);
    try {
      const result = await apiLogin(email, password);
      await setAuth(result.token, result.user);
    } catch (error) {
      Alert.alert(
        "Login failed",
        error instanceof Error ? error.message : "Check your credentials."
      );
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <AuthScreenLayout
      title="Welcome back"
      footer={
        <>
          <PrimaryButton
            onPress={submit}
            disabled={isSubmitting}
            borderRadius={999}
            minHeight={56}
            marginBottom="$3"
            backgroundColor="#00958f"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </PrimaryButton>
          <XStack justifyContent="center" alignItems="center" gap="$2">
            <Text color="#475569" fontSize="$3">
              Don&apos;t have an account?
            </Text>
            <Pressable onPress={() => navigation.navigate("Register")}>
              <Text color="#00958f" fontSize="$3" fontWeight="900">
                Sign Up
              </Text>
            </Pressable>
          </XStack>
        </>
      }
    >
      <YStack gap="$2">
        <AuthTextField
          label="Email address"
          name="email"
          control={control}
          type="email"
          placeholder="vicky@gmail.com"
        />
        <AuthTextField label="Password" name="password" control={control} type="password" />
      </YStack>
    </AuthScreenLayout>
  );
}
