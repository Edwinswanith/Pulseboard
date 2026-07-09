import { useEffect } from "react";
import { Platform } from "react-native";
import {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming
} from "react-native-reanimated";
import { springs, timings } from "./springs";

export function useEntranceAnimation({ delay = 0 }: { delay?: number } = {}) {
  const isWeb = Platform.OS === "web";
  const opacity = useSharedValue(isWeb ? 1 : 0);
  const translateY = useSharedValue(isWeb ? 0 : 16);

  useEffect(() => {
    if (isWeb) {
      opacity.value = 1;
      translateY.value = 0;
      return;
    }
    opacity.value = withDelay(delay, withTiming(1, timings.medium));
    translateY.value = withDelay(delay, withSpring(0, springs.gentle));
  }, [delay, isWeb, opacity, translateY]);

  return useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }]
  }));
}
