import React from "react";
import { GetProps, Text, styled, YStack } from "tamagui";

const Frame = styled(YStack, {
  name: "SecondaryButton",
  backgroundColor: "$surface",
  borderColor: "$borderColor",
  borderWidth: 1,
  borderRadius: "$4",
  paddingVertical: "$2",
  paddingHorizontal: "$4",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 48,
  animation: "quick",
  pressStyle: { backgroundColor: "$backgroundPress", scale: 0.97 },
  hoverStyle: { backgroundColor: "$backgroundHover" },

  variants: {
    tone: {
      ghost: {
        backgroundColor: "transparent",
        borderWidth: 0,
        minHeight: 44,
        pressStyle: { backgroundColor: "transparent", scale: 0.97 },
        hoverStyle: { backgroundColor: "transparent" }
      }
    },
    disabled: {
      true: { opacity: 0.5, pointerEvents: "none" }
    }
  } as const
});

type SecondaryButtonProps = GetProps<typeof Frame> & {
  children: string;
  onPress: () => void;
  tone?: "outlined" | "ghost";
  accessibilityLabel?: string;
};

export function SecondaryButton({
  children,
  onPress,
  disabled,
  tone,
  accessibilityLabel,
  ...rest
}: SecondaryButtonProps) {
  return (
    <Frame
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      tone={tone === "ghost" ? "ghost" : undefined}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      {...rest}
    >
      <Text color={tone === "ghost" ? "$accent" : "$color"} fontSize="$4" fontWeight="700">
        {children}
      </Text>
    </Frame>
  );
}
