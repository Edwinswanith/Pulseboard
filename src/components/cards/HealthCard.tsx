import React from "react";
import { Text, YStack } from "tamagui";
import { GlassCard } from "./GlassCard";

type HealthCardProps = {
  title: string;
  description?: string;
  children?: React.ReactNode;
};

export function HealthCard({ title, description, children }: HealthCardProps) {
  return (
    <GlassCard>
      <YStack gap="$1">
        <Text fontSize="$6" fontWeight="900" color="$color">
          {title}
        </Text>
        {description ? (
          <Text color="$colorMuted" fontSize="$4" lineHeight={23}>
            {description}
          </Text>
        ) : null}
      </YStack>
      {children}
    </GlassCard>
  );
}
