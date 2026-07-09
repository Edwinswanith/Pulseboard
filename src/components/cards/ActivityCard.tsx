import React from "react";
import { Text, XStack, YStack } from "tamagui";
import { GlassCard } from "./GlassCard";

type ActivityCardProps = {
  date: string;
  steps: number;
  activeCalories: number;
  distance: number;
};

export const ActivityCard = React.memo(function ActivityCard({
  date,
  steps,
  activeCalories,
  distance
}: ActivityCardProps) {
  return (
    <GlassCard>
      <XStack justifyContent="space-between" alignItems="center" flexWrap="wrap" gap="$2">
        <YStack>
          <Text color="$color" fontWeight="800" fontSize="$4">
            {date}
          </Text>
          <Text color="$colorMuted" fontSize="$2">
            {steps.toLocaleString()} steps · {activeCalories} kcal · {distance} km
          </Text>
        </YStack>
      </XStack>
    </GlassCard>
  );
});
