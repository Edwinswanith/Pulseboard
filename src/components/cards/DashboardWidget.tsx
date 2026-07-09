import React from "react";
import { Text, YStack } from "tamagui";
import { PrimaryButton } from "../buttons/PrimaryButton";
import { CircularProgress } from "../indicators/CircularProgress";
import { GlassCard } from "./GlassCard";

type DashboardWidgetProps = {
  source: string;
  lastSync: string;
  onSync: () => void;
  syncing?: boolean;
};

export function DashboardWidget({ source, lastSync, onSync, syncing }: DashboardWidgetProps) {
  return (
    <GlassCard>
      <YStack gap="$1">
        <Text color="$color" fontWeight="700">
          Connected source: {source}
        </Text>
        <Text color="$colorMuted">Last sync: {lastSync}</Text>
      </YStack>
      <PrimaryButton onPress={onSync} disabled={syncing}>
        {syncing ? "Syncing…" : "Sync now"}
      </PrimaryButton>
      {syncing ? <CircularProgress /> : null}
    </GlassCard>
  );
}
