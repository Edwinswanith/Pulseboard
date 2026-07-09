import React from "react";
import { Text, XStack, YStack } from "tamagui";
import { HeartPulse } from "../indicators/HeartPulse";
import { GlassCard } from "./GlassCard";

export function HeartRateCard({ bpm }: { bpm?: number }) {
  return (
    <GlassCard>
      <XStack alignItems="center" gap="$4">
        <HeartPulse size={100} />
        <YStack>
          <Text fontSize="$3" color="$colorMuted">
            Latest heart rate
          </Text>
          <Text fontSize="$9" fontWeight="900" color="$color">
            {bpm ?? "--"}
            <Text fontSize="$5" color="$colorMuted">
              {" "}
              bpm
            </Text>
          </Text>
        </YStack>
      </XStack>
    </GlassCard>
  );
}
