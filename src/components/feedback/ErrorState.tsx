import React from "react";
import { AlertTriangle } from "lucide-react-native";
import { Text, YStack, useTheme } from "tamagui";
import { SecondaryButton } from "../buttons/SecondaryButton";

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const theme = useTheme();

  return (
    <YStack alignItems="center" gap="$3" paddingVertical="$6">
      <AlertTriangle color={theme.danger?.val} size={32} />
      <Text color="$colorMuted" fontSize="$4" textAlign="center">
        {message}
      </Text>
      {onRetry ? <SecondaryButton onPress={onRetry}>Try again</SecondaryButton> : null}
    </YStack>
  );
}
