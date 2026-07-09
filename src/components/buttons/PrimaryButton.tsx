import React from "react";
import { GetProps, Text, styled, YStack } from "tamagui";

const Frame = styled(YStack, {
  name: "PrimaryButton",
  backgroundColor: "$accent",
  borderRadius: "$4",
  paddingVertical: "$2",
  paddingHorizontal: "$4",
  alignItems: "center",
  justifyContent: "center",
  minHeight: 48,
  shadowColor: "$shadowColor",
  shadowOpacity: 1,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
  animation: "quick",
  pressStyle: { backgroundColor: "$accentPress", scale: 0.97 },
  hoverStyle: { backgroundColor: "$accentHover" },

  variants: {
    disabled: {
      true: { opacity: 0.5, pointerEvents: "none" }
    }
  } as const
});

type PrimaryButtonProps = GetProps<typeof Frame> & {
  children: string;
  onPress: () => void;
  accessibilityLabel?: string;
};

export function PrimaryButton({
  children,
  onPress,
  disabled,
  accessibilityLabel,
  ...rest
}: PrimaryButtonProps) {
  return (
    <Frame
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      {...rest}
    >
      <Text color="$onAccent" fontSize="$4" fontWeight="800">
        {children}
      </Text>
    </Frame>
  );
}
