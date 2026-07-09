import React, { useEffect } from "react";
import { Canvas, Circle } from "@shopify/react-native-skia";
import { useDerivedValue, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { Text, XStack, useTheme } from "tamagui";

type HealthStatusIndicatorProps = {
  label: string;
  tone?: "success" | "warning" | "muted";
};

export function HealthStatusIndicator({ label, tone = "success" }: HealthStatusIndicatorProps) {
  const theme = useTheme();
  const pulse = useSharedValue(0);
  const color =
    tone === "success"
      ? theme.success?.val
      : tone === "warning"
        ? theme.warning?.val
        : theme.colorMuted?.val;

  useEffect(() => {
    pulse.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
  }, [pulse]);

  const opacity = useDerivedValue(() => 0.5 + pulse.value * 0.5);

  return (
    <XStack
      alignItems="center"
      gap="$2"
      backgroundColor="$surfaceElevated"
      paddingHorizontal="$2"
      paddingVertical="$1"
      borderRadius="$full"
    >
      <Canvas style={{ width: 10, height: 10 }}>
        <Circle cx={5} cy={5} r={4} color={color} opacity={opacity} />
      </Canvas>
      <Text fontSize="$2" fontWeight="700" color="$colorMuted">
        {label}
      </Text>
    </XStack>
  );
}
