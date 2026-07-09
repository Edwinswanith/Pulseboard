import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "tamagui";

export function GradientBackground({ width, height }: { width: number; height: number }) {
  const theme = useTheme();

  if (width <= 0 || height <= 0) return null;

  return (
    <LinearGradient
      colors={[theme.accent?.val ?? "#0d9488", theme.accentSecondary?.val ?? "#0891b2"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ position: "absolute", top: 0, left: 0, width, height }}
    />
  );
}
