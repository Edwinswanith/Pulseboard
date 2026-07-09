import React from "react";
import { Info } from "lucide-react-native";
import { Text, YStack, useTheme } from "tamagui";

export function EmptyState({ message }: { message: string }) {
  const theme = useTheme();

  return (
    <YStack alignItems="center" gap="$2" paddingVertical="$6">
      <Info color={theme.colorMuted?.val} size={28} />
      <Text color="$colorMuted" fontSize="$4" textAlign="center">
        {message}
      </Text>
    </YStack>
  );
}
