import React from "react";
import { Text, YStack } from "tamagui";
import { HealthSummary } from "@/services/health/types";

export function SyncDetailsContent({ summary }: { summary?: HealthSummary }) {
  return (
    <YStack gap="$2">
      <Text fontSize="$6" fontWeight="800" color="$color">
        Sync details
      </Text>
      <Text color="$colorMuted">Source: {summary?.source ?? "Unknown"}</Text>
      <Text color="$colorMuted">Heart rate: {summary?.heartRateLatest ?? "--"} bpm</Text>
      <Text color="$colorMuted">Steps: {summary?.steps ?? "--"}</Text>
      <Text color="$colorMuted">SpO2: {summary?.oxygenSaturation ? `${summary.oxygenSaturation}%` : "--"}</Text>
      <Text color="$colorMuted">Sleep: {summary?.sleepHours ? `${summary.sleepHours} hrs` : "--"}</Text>
      <Text color="$colorMuted">
        Respiratory rate: {summary?.respiratoryRate ? `${summary.respiratoryRate} br/min` : "--"}
      </Text>
      <Text color="$colorMuted">Active calories: {summary?.activeCalories ?? "--"} kcal</Text>
      <Text color="$colorMuted">Distance: {summary?.distance ?? "--"} km</Text>
      <Text color="$colorMuted">
        Synced at:{" "}
        {summary?.syncedAt ? new Date(summary.syncedAt).toLocaleString() : "Not synced yet"}
      </Text>
    </YStack>
  );
}
