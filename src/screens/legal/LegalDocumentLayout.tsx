import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Text, YStack } from "tamagui";
import { ScreenContainer } from "../../components/layout/ScreenContainer";

export type LegalSection = {
  heading: string;
  body: string;
};

type LegalDocumentLayoutProps = {
  title: string;
  updatedAt: string;
  intro: string;
  sections: LegalSection[];
};

export function LegalDocumentLayout({
  title,
  updatedAt,
  intro,
  sections
}: LegalDocumentLayoutProps) {
  const navigation = useNavigation();

  return (
    <ScreenContainer>
      <YStack gap="$4" maxWidth={720} width="100%" alignSelf="center" paddingBottom="$8">
        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={styles.back}
        >
          <Text color="#00958f" fontSize="$3" fontWeight="800">
            Back
          </Text>
        </Pressable>

        <YStack gap="$2">
          <Text color="#111827" fontSize={28} fontWeight="900">
            {title}
          </Text>
          <Text color="#64748b" fontSize="$2">
            Last updated: {updatedAt}
          </Text>
          <Text color="#475569" fontSize="$4" lineHeight={24}>
            {intro}
          </Text>
        </YStack>

        {sections.map((section) => (
          <YStack key={section.heading} gap="$2">
            <Text color="#111827" fontSize="$5" fontWeight="800">
              {section.heading}
            </Text>
            <Text color="#475569" fontSize="$4" lineHeight={24}>
              {section.body}
            </Text>
          </YStack>
        ))}
      </YStack>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  back: {
    alignSelf: "flex-start",
    paddingVertical: 4
  }
});
