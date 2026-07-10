import React from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, XStack, YStack } from "tamagui";

const healthyLogo = require("../../../assets/images/healthy-logo-transparent.png");
const authLandscape = require("../../../assets/images/auth-landscape-transparent.png");

type AuthScreenLayoutProps = {
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function AuthScreenLayout({ title, children, footer }: AuthScreenLayoutProps) {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const compact = height < 760;
  const landscapeHeight = compact ? 96 : 132;
  const horizontalPadding = width < 420 ? 28 : 42;

  return (
    <YStack flex={1} backgroundColor="#f8fbfc">
      <LinearGradient colors={["#ecfbfa", "#f8fbfc", "#ffffff"]} style={StyleSheet.absoluteFill} />
      <View style={[styles.wave, styles.waveLeft]} pointerEvents="none" />
      <View style={[styles.wave, styles.waveRight]} pointerEvents="none" />
      <View pointerEvents="none" style={[styles.landscapeWrap, { height: landscapeHeight }]}>
        <Image source={authLandscape} style={styles.landscape} resizeMode="cover" />
      </View>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 8 : 0}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingHorizontal: horizontalPadding,
              paddingTop: insets.top + (compact ? 14 : 22),
              paddingBottom: landscapeHeight + insets.bottom + 12
            }
          ]}
        >
          <YStack width="100%" maxWidth={520} alignSelf="center">
            <YStack alignItems="center" marginTop={compact ? "$1" : "$3"}>
              <XStack alignItems="center" gap="$2">
                <Image source={healthyLogo} style={[styles.logo, compact && styles.logoCompact]} />
                <Text color="#111827" fontSize={compact ? 30 : 34} fontWeight="900">
                  Healthy
                </Text>
              </XStack>
            </YStack>
            <YStack minHeight={compact ? 96 : 136} alignItems="center" justifyContent="center">
              <Text
                color="#111827"
                fontSize={compact ? 24 : 28}
                fontWeight="900"
                lineHeight={compact ? 30 : 34}
                textAlign="center"
                width="100%"
              >
                {title}
              </Text>
            </YStack>
            <YStack gap={compact ? "$2" : "$3"} width="100%">
              {children}
              {footer}
            </YStack>
          </YStack>
        </ScrollView>
      </KeyboardAvoidingView>
    </YStack>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    zIndex: 2
  },
  scrollContent: {
    flexGrow: 1,
    width: "100%"
  },
  logo: {
    width: 56,
    height: 56
  },
  logoCompact: {
    width: 48,
    height: 48
  },
  landscapeWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1
  },
  landscape: {
    width: "100%",
    height: "100%"
  },
  wave: {
    position: "absolute",
    height: 150,
    borderRadius: 999,
    backgroundColor: "rgba(19, 213, 201, 0.08)"
  },
  waveLeft: {
    top: 210,
    left: -80,
    width: 360,
    transform: [{ rotate: "9deg" }]
  },
  waveRight: {
    top: 225,
    right: -70,
    width: 330,
    transform: [{ rotate: "-10deg" }]
  }
});
