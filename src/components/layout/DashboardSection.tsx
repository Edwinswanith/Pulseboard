import React from "react";
import { Text, YStack } from "tamagui";

type DashboardSectionProps = {
  tag: string;
  children: React.ReactNode;
};

export function DashboardSection({ tag, children }: DashboardSectionProps) {
  return (
    <YStack gap="$2" tag="section" aria-label={tag}>
      <Text
        color="$accent"
        fontSize="$1"
        fontWeight="800"
        letterSpacing={0.8}
        textTransform="uppercase"
      >
        {tag}
      </Text>
      {children}
    </YStack>
  );
}
