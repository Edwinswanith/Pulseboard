import React from "react";
import { Platform } from "react-native";
import { Watch } from "lucide-react-native";
import { Text, XStack, YStack } from "tamagui";
import { PrimaryButton } from "../buttons/PrimaryButton";
import { HealthStatusIndicator } from "../indicators/HealthStatusIndicator";
import { DeviceStatus } from "../../services/health/types";

type DeviceConnectSheetContentProps = {
  status?: DeviceStatus;
  onConnect: () => void;
  connecting?: boolean;
};

export function DeviceConnectSheetContent({
  status,
  onConnect,
  connecting
}: DeviceConnectSheetContentProps) {
  const platformLabel =
    Platform.OS === "ios"
      ? "Apple Health"
      : Platform.OS === "android"
        ? "fitness band via Health Connect"
        : "health band";

  return (
    <YStack gap="$3">
      <XStack alignItems="center" gap="$2">
        <Watch color="#00afa5" size={22} />
        <Text fontSize="$5" fontWeight="800" color="$color">
          Connect device
        </Text>
      </XStack>
      <Text color="$colorMuted" fontSize="$3">
        {Platform.OS === "ios"
          ? "Connect Apple Health to sync Apple Watch and iPhone health data into this dashboard."
          : `Pair your ${platformLabel} to sync heart rate, oxygen saturation, steps, sleep, respiratory rate, calories, and distance into this dashboard.`}
      </Text>
      <HealthStatusIndicator
        label={status?.sourceName ?? "No device connected"}
        tone={
          status?.demoMode
            ? "warning"
            : status?.permissionStatus === "granted"
              ? "success"
              : "muted"
        }
      />
      <PrimaryButton onPress={onConnect} disabled={connecting}>
        {connecting
          ? "Connecting..."
          : Platform.OS === "ios"
            ? "Connect Apple Health"
            : Platform.OS === "android"
              ? "Connect band"
              : "Enable demo source"}
      </PrimaryButton>
    </YStack>
  );
}
