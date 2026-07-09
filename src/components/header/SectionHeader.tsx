import React from "react";
import { Text, XStack } from "tamagui";

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <XStack justifyContent="space-between" alignItems="center">
      <Text fontSize="$6" fontWeight="700" color="$color">
        {title}
      </Text>
      {action}
    </XStack>
  );
}
