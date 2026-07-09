import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming
} from "react-native-reanimated";
import { useTheme } from "tamagui";

type LoadingSkeletonProps = {
  height?: number;
  radius?: number;
};

export function LoadingSkeleton({ height = 24, radius = 12 }: LoadingSkeletonProps) {
  const theme = useTheme();
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 700, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      style={[
        style,
        { height, borderRadius: radius, backgroundColor: theme.borderColor?.val, width: "100%" }
      ]}
    />
  );
}
