import React from "react";
import { Image, StyleSheet } from "react-native";
import { Text, XStack, YStack } from "tamagui";
import { UserProfile } from "@/services/types";
import { SecondaryButton } from "../buttons/SecondaryButton";
import { GlassCard } from "./GlassCard";

const avatar = require("../../../assets/images/alex-avatar.png");

export function ProfileCard({ user, onEdit }: { user?: UserProfile; onEdit: () => void }) {
  return (
    <GlassCard>
      <XStack alignItems="center" gap="$3">
        <Image source={avatar} style={styles.avatar} />
        <YStack flex={1} gap="$1">
          <Text fontSize="$7" fontWeight="900" color="$color">
            {user?.name || "Your name"}
          </Text>
          <Text fontSize="$3" color="$colorMuted">
            {user?.email}
          </Text>
        </YStack>
      </XStack>
      <XStack gap="$3" marginTop="$3" flexWrap="wrap">
        <YStack backgroundColor="#eafbfa" borderRadius="$4" padding="$3" flex={1} minWidth={130}>
          <Text fontSize="$2" color="$colorMuted">
            Height
          </Text>
          <Text fontSize="$5" color="$color" fontWeight="900">
            {user?.height || "--"}
          </Text>
        </YStack>
        <YStack backgroundColor="#fff4e8" borderRadius="$4" padding="$3" flex={1} minWidth={130}>
          <Text fontSize="$2" color="$colorMuted">
            Weight
          </Text>
          <Text fontSize="$5" color="$color" fontWeight="900">
            {user?.weight || "--"}
          </Text>
        </YStack>
      </XStack>
      <SecondaryButton onPress={onEdit}>Edit profile</SecondaryButton>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 82,
    height: 82,
    borderRadius: 41
  }
});
