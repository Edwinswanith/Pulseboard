import React from "react";
import { Text, XStack, YStack } from "tamagui";
import { GlassCard } from "./GlassCard";

type Stat = { label: string; value: string };

export function StatisticCard({ stats }: { stats: Stat[] }) {
  return (
    <GlassCard>
      <XStack justifyContent="space-around">
        {stats.map((stat) => (
          <YStack key={stat.label} alignItems="center" gap="$1">
            <Text fontSize="$3" color="$colorMuted">
              {stat.label}
            </Text>
            <Text fontSize="$6" fontWeight="800" color="$color">
              {stat.value}
            </Text>
          </YStack>
        ))}
      </XStack>
    </GlassCard>
  );
}
