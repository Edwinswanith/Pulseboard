import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useTheme } from "tamagui";

// Web fallback: @shopify/react-native-skia's web binding (Skia = JsiSkApi(global.CanvasKit))
// evaluates once at module-import time, before CanvasKit finishes loading, so Skia canvases
// can't be used reliably here. Native keeps the real Skia version (HeartPulse.tsx).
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

  const baseSize = size / 3;

  const ringStyle = useAnimatedStyle(() => ({
    width: baseSize + progress.value * (size - baseSize),
    height: baseSize + progress.value * (size - baseSize),
    borderRadius: (baseSize + progress.value * (size - baseSize)) / 2,
    opacity: 1 - progress.value
  }));

  return (
    <Animated.View
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.View
        style={[{ position: "absolute", backgroundColor: theme.accent?.val }, ringStyle]}
      />
      <Animated.View
        style={{
          width: baseSize,
          height: baseSize,
          borderRadius: baseSize / 2,
          backgroundColor: theme.accent?.val
        }}
      />
    </Animated.View>
  );
}
