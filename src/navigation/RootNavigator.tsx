import React, { useEffect, useMemo } from "react";
import { ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { YStack } from "tamagui";
import { useAuthStore } from "../hooks/store/useAuthStore";
import { AuthStack } from "./AuthStack";
import { linking } from "./linking";
import { MainStack } from "./MainStack";
import { OnboardingStack } from "./OnboardingStack";

export function RootNavigator() {
  const phase = useAuthStore((state) => state.phase);
  const hydrate = useAuthStore((state) => state.hydrate);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const navigationLinking = useMemo(
    () => ({
      ...linking,
      // Keep deep links on for signed-out web legal pages (/privacy, /content-rights).
      enabled: phase !== "booting"
    }),
    [phase]
  );

  if (phase === "booting") {
    return (
      <YStack flex={1} alignItems="center" justifyContent="center" backgroundColor="$background">
        <ActivityIndicator size="large" color="#00afa5" />
      </YStack>
    );
  }

  return (
    <NavigationContainer key={phase} linking={navigationLinking}>
      {phase === "signedOut" ? (
        <AuthStack />
      ) : phase === "onboarding" ? (
        <OnboardingStack />
      ) : (
        <MainStack />
      )}
    </NavigationContainer>
  );
}
