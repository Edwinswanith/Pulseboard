import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, XStack, YStack } from "tamagui";

type FixedScreenHeaderProps = {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
  onBack?: () => void;
};

export function FixedScreenHeader({ title, subtitle, rightAction, onBack }: FixedScreenHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <YStack
      position="absolute"
      top={0}
      left={0}
      right={0}
      zIndex={20}
      paddingTop={insets.top + 8}
      paddingBottom="$2"
      paddingHorizontal="$3"
      backgroundColor="$background"
      borderBottomWidth={1}
      borderBottomColor="$borderColor"
    >
      <XStack alignItems="center" justifyContent="space-between" gap="$2">
        <XStack alignItems="center" gap="$2" flex={1} minWidth={0}>
          {onBack ? (
            <Pressable onPress={onBack} style={styles.backButton} accessibilityRole="button">
              <Text color="$accent" fontSize="$4" fontWeight="800">
                Back
              </Text>
            </Pressable>
          ) : null}
          <YStack flex={1} minWidth={0}>
            <Text color="$color" fontSize="$5" fontWeight="800" numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text color="$colorMuted" fontSize="$2" numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </YStack>
        </XStack>
        {rightAction}
      </XStack>
    </YStack>
  );
}

export function useFixedHeaderHeight(hasSubtitle = false) {
  const insets = useSafeAreaInsets();
  return insets.top + (hasSubtitle ? 78 : 58);
}

const styles = StyleSheet.create({
  backButton: {
    paddingVertical: 4,
    paddingRight: 8
  }
});
