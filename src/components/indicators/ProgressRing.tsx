import React, { useEffect } from "react";
import { Canvas, Path, Skia } from "@shopify/react-native-skia";
import { useDerivedValue, useSharedValue, withTiming } from "react-native-reanimated";
import { useTheme } from "tamagui";

type ProgressRingProps = {
  progress: number;
  size?: number;
  strokeWidth?: number;
};

export function ProgressRing({ progress, size = 120, strokeWidth = 12 }: ProgressRingProps) {
  const theme = useTheme();
  const animatedProgress = useSharedValue(0);

  useEffect(() => {
    animatedProgress.value = withTiming(Math.min(Math.max(progress, 0), 1), { duration: 800 });
  }, [progress, animatedProgress]);

  const rect = {
    x: strokeWidth / 2,
    y: strokeWidth / 2,
    width: size - strokeWidth,
    height: size - strokeWidth
  };

  const trackPath = Skia.Path.Make();
  trackPath.addArc(rect, 0, 360);

  const progressPath = useDerivedValue(() => {
    const path = Skia.Path.Make();
    path.addArc(rect, -90, 360 * animatedProgress.value);
    return path;
  }, [animatedProgress]);

  return (
    <Canvas style={{ width: size, height: size }}>
      <Path
        path={trackPath}
        style="stroke"
        strokeWidth={strokeWidth}
        color={theme.borderColor?.val}
      />
      <Path
        path={progressPath}
        style="stroke"
        strokeWidth={strokeWidth}
        strokeCap="round"
        color={theme.accent?.val}
      />
    </Canvas>
  );
}
