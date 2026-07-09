import React from "react";
import { ScrollView, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { YStack } from "tamagui";

export function ScreenContainer({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  return (
    <ScrollView
      style={{ backgroundColor: "#f8fbfc" }}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top }}
    >
      <YStack
        flex={1}
        width="100%"
        maxWidth={width >= 900 ? 1040 : 760}
        alignSelf="center"
        padding={width < 420 ? "$3" : "$5"}
        gap="$4"
        backgroundColor="$background"
      >
        {children}
      </YStack>
    </ScrollView>
  );
}
