import React, { useEffect } from "react";
import { Canvas, Path, Skia } from "@shopify/react-native-skia";
import {
  Easing,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useTheme } from "tamagui";

export function BrandedLoader({ size = 40 }: { size?: number }) {
  const theme = useTheme();
  const rotation = useSharedValue(0);

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 900, easing: Easing.linear }),
      -1,
      false
    );
  }, [rotation]);

  const strokeWidth = size / 10;

  const path = useDerivedValue(() => {
    const p = Skia.Path.Make();
    p.addArc(
      {
        x: strokeWidth / 2,
        y: strokeWidth / 2,
        width: size - strokeWidth,
        height: size - strokeWidth
      },
      rotation.value,
      270
    );
    return p;
  }, [rotation]);

  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path={path}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        color={theme.accent?.val}
      />
    </Canvas>
  );
}
