import React from "react";
import { Text } from "tamagui";
import { GlassCard } from "../cards/GlassCard";

type HealthMetricTileProps = {
  label: string;
  value: string;
};

export const HealthMetricTile = React.memo(function HealthMetricTile({
  label,
  value
}: HealthMetricTileProps) {
  return (
    <GlassCard flex={1} minWidth={140}>
      <Text fontSize="$3" color="$colorMuted">
        {label}
      </Text>
      <Text fontSize="$7" fontWeight="800" color="$color">
        {value}
      </Text>
    </GlassCard>
  );
});
