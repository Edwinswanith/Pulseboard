import React, { useEffect, useState } from "react";
import { Alert, Platform, Pressable, StyleSheet, View } from "react-native";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { Text, XStack, YStack } from "tamagui";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { PrimaryButton } from "../components/buttons/PrimaryButton";
import { AuthTextField } from "../components/forms/AuthTextField";
import { GoogleLogo } from "../components/icons/GoogleLogo";
import { AuthScreenLayout } from "../components/layout/AuthScreenLayout";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { useLoginForm } from "../features/auth/useLoginForm";
import { AuthStackParamList } from "../navigation/types";
import { apiGoogleLogin, apiLogin } from "../services/api";

WebBrowser.maybeCompleteAuthSession();

const googleIosClientId =
  process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ??
  "895210689446-bltvvib0v1h1pnimmbhh8g3qkgssqjim.apps.googleusercontent.com";
const googleIosRedirectScheme =
  "com.googleusercontent.apps.895210689446-bltvvib0v1h1pnimmbhh8g3qkgssqjim";
const googleIosRedirectUri = `${googleIosRedirectScheme}:/oauthredirect`;

type GoogleIdTokenClaims = {
  sub?: string;
  email?: string;
  email_verified?: boolean | "true" | "false";
  name?: string;
  given_name?: string;
};

function decodeJwtPayload<T>(token: string): T | null {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return null;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "===".slice((normalized.length + 3) % 4);
    return JSON.parse(globalThis.atob(padded)) as T;
  } catch {
    return null;
  }
}

function buildLocalGoogleUser(idToken: string) {
  const claims = decodeJwtPayload<GoogleIdTokenClaims>(idToken);
  const email = claims?.email?.trim().toLowerCase();
  const isVerified = claims?.email_verified === true || claims?.email_verified === "true";

  if (!email || !isVerified) {
    throw new Error("Google did not return a verified email address.");
  }

  return {
    id: claims?.sub ? `google:${claims.sub}` : `google:${email}`,
    name: claims?.name ?? claims?.given_name ?? "",
    email,
    dateOfBirth: "",
    gender: "",
    height: "",
    weight: "",
    onboardingComplete: true
  };
}

export function LoginScreen() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList, "Login">>();
  const { control, handleSubmit } = useLoginForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const [googleRequest, googleResponse, promptGoogleAsync] = Google.useAuthRequest({
    iosClientId: googleIosClientId,
    redirectUri: googleIosRedirectUri,
    scopes: ["openid", "profile", "email"]
  });
  const isGoogleLoginAvailable = Platform.OS === "ios";

  useEffect(() => {
    if (googleResponse?.type !== "success") return;

    const idToken = googleResponse.authentication?.idToken ?? googleResponse.params?.id_token;
    if (!idToken) {
      setIsGoogleSubmitting(false);
      Alert.alert("Google login failed", "Google did not return an ID token.");
      return;
    }

    void completeGoogleLogin(idToken);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [googleResponse]);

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

  async function completeGoogleLogin(idToken: string) {
    try {
      const result = await apiGoogleLogin(idToken);
      await setAuth(result.token, result.user);
    } catch (error) {
      try {
        await setAuth(idToken, buildLocalGoogleUser(idToken));
      } catch {
        Alert.alert(
          "Google login failed",
          error instanceof Error ? error.message : "Please try again."
        );
      }
    } finally {
      setIsGoogleSubmitting(false);
    }
  }

  async function loginWithGoogle() {
    if (!isGoogleLoginAvailable) {
      Alert.alert("Google login unavailable", "Google login is enabled for iOS only.");
      return;
    }

    if (!googleIosClientId) {
      Alert.alert(
        "Google login is not configured",
        "Add EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID and GOOGLE_IOS_CLIENT_ID, then rebuild the app."
      );
      return;
    }

    setIsGoogleSubmitting(true);
    const result = await promptGoogleAsync();
    if (result.type !== "success") {
      setIsGoogleSubmitting(false);
    }
  }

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
      <YStack gap="$3">
        {isGoogleLoginAvailable ? (
          <>
            <Pressable
              onPress={loginWithGoogle}
              disabled={!googleRequest || isGoogleSubmitting || isSubmitting}
              accessibilityRole="button"
              accessibilityLabel="Continue with Google"
              style={({ pressed }) => [
                styles.googleButton,
                pressed && styles.googleButtonPressed,
                (!googleRequest || isGoogleSubmitting || isSubmitting) && styles.disabled
              ]}
            >
              <View style={styles.googleIcon}>
                <GoogleLogo size={22} />
              </View>
              <Text color="#172033" fontSize="$4" fontWeight="800">
                {isGoogleSubmitting ? "Connecting..." : "Continue with Google"}
              </Text>
            </Pressable>
            <XStack alignItems="center" gap="$3" paddingVertical="$1">
              <View style={styles.divider} />
              <Text color="#718096" fontSize="$2" fontWeight="700">
                OR
              </Text>
              <View style={styles.divider} />
            </XStack>
          </>
        ) : null}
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

const styles = StyleSheet.create({
  googleButton: {
    width: "100%",
    minHeight: 56,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.1)",
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 18,
    shadowColor: "rgba(13, 60, 72, 0.12)",
    shadowOpacity: 1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4
  },
  googleButtonPressed: {
    transform: [{ scale: 0.98 }],
    backgroundColor: "#f8fafc"
  },
  googleIcon: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center"
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "rgba(15, 23, 42, 0.1)"
  },
  disabled: {
    opacity: 0.55
  }
});
