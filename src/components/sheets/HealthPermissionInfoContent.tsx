import React from "react";
import { Platform } from "react-native";
import { Text, YStack } from "tamagui";

const dataTypes = [
  "Heart rate",
  "Steps",
  "Active calories",
  "Distance",
  Platform.OS === "ios" ? "Workouts" : "Exercise sessions"
];

export function HealthPermissionInfoContent() {
  return (
    <YStack gap="$2">
      <Text fontSize="$6" fontWeight="800" color="$color">
        What data is requested
      </Text>
      <Text color="$colorMuted">
        {Platform.OS === "ios"
          ? "Apple Watch and iPhone health data is read through Apple Health on your iPhone."
          : Platform.OS === "android"
            ? "Android data is read through Health Connect."
            : "Web shows synced health dashboard only — no device permissions are requested here."}
      </Text>
      {dataTypes.map((type) => (
        <Text key={type} color="$color">
          • {type}
        </Text>
      ))}
    </YStack>
  );
}
