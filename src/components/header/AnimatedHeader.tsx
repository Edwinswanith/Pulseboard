import React from "react";
import Animated, {
  Extrapolation,
  SharedValue,
  interpolate,
  useAnimatedStyle
} from "react-native-reanimated";
import { Text, YStack } from "tamagui";

type AnimatedHeaderProps = {
  scrollY: SharedValue<number>;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
};

export function AnimatedHeader({ scrollY, title, subtitle, action }: AnimatedHeaderProps) {
  const style = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, 80], [1, 0.4], Extrapolation.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 80], [0, -12], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });

  return (
    <Animated.View style={style}>
      <YStack flexDirection="row" justifyContent="space-between" alignItems="flex-start" gap="$2">
        <YStack gap="$1">
          <Text fontSize="$8" fontWeight="800" color="$color">
            {title}
          </Text>
          {subtitle ? (
            <Text fontSize="$4" color="$colorMuted">
              {subtitle}
            </Text>
          ) : null}
        </YStack>
        {action}
      </YStack>
    </Animated.View>
  );
}
