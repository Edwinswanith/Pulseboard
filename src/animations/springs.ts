import { WithSpringConfig, WithTimingConfig } from "react-native-reanimated";

export const springs: Record<"gentle" | "snappy" | "bouncy", WithSpringConfig> = {
  gentle: { damping: 20, mass: 1, stiffness: 90 },
  snappy: { damping: 18, mass: 0.8, stiffness: 180 },
  bouncy: { damping: 12, mass: 0.9, stiffness: 160 }
};

export const timings: Record<"quick" | "medium" | "slow", WithTimingConfig> = {
  quick: { duration: 120 },
  medium: { duration: 220 },
  slow: { duration: 360 }
};
