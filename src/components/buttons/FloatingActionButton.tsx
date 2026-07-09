import React, { useEffect } from "react";
import { Pressable } from "react-native";
import { Zap } from "lucide-react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { useTheme } from "tamagui";

export function FloatingActionButton({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 160 });
  }, [scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={[style, { position: "absolute", right: 20, bottom: 24 }]}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Sync now"
        style={({ pressed }) => ({
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: theme.accent?.val,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.85 : 1,
          shadowColor: theme.shadowColor?.val,
          shadowOpacity: 1,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
          elevation: 6
        })}
      >
        <Zap color={theme.onAccent?.val} size={24} />
      </Pressable>
    </Animated.View>
  );
}
