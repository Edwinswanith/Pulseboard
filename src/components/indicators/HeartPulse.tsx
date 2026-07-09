import React, { useEffect } from "react";
import { Canvas, Circle } from "@shopify/react-native-skia";
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useTheme } from "tamagui";

export function HeartPulse({ size = 140 }: { size?: number }) {
  const theme = useTheme();
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.out(Easing.ease) }),
      -1,
      false
    );
  }, [progress]);

  const center = size / 2;
  const baseRadius = size / 6;

  const outerRadius = useDerivedValue(() => baseRadius + progress.value * (center - baseRadius));
  const outerOpacity = useDerivedValue(() => 1 - progress.value);

  return (
    <Canvas style={{ width: size, height: size }}>
      <Circle
        cx={center}
        cy={center}
        r={outerRadius}
        color={theme.accent?.val}
        opacity={outerOpacity}
      />
      <Circle cx={center} cy={center} r={baseRadius} color={theme.accent?.val} />
    </Canvas>
  );
}
