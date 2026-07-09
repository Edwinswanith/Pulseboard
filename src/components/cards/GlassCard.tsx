import React from "react";
import { Platform } from "react-native";
import { BlurView } from "expo-blur";
import { StackProps, YStack, styled } from "tamagui";

const Overlay = styled(YStack, {
  name: "GlassCardOverlay",
  backgroundColor: "$surfaceElevated",
  opacity: 0.94,
  padding: "$3",
  gap: "$2",
  shadowColor: "$shadowColor",
  shadowOpacity: 1,
  shadowRadius: 22,
  shadowOffset: { width: 0, height: 12 },
  elevation: 5
});

export function GlassCard({ children, ...rest }: { children: React.ReactNode } & StackProps) {
  return (
    <YStack
      borderRadius="$5"
      borderWidth={1}
      borderColor="$borderColor"
      overflow="hidden"
      {...rest}
    >
      <BlurView
        intensity={Platform.OS === "web" ? 28 : 48}
        tint="default"
        experimentalBlurMethod={Platform.OS === "android" ? "dimezisBlurView" : undefined}
        style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      />
      <Overlay>{children}</Overlay>
    </YStack>
  );
}
