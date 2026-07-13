import React from "react";
import { Platform, Pressable } from "react-native";
import { Text, XStack } from "tamagui";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../navigation/types";

export function WebLegalLinks() {
  const navigation = useNavigation<NativeStackNavigationProp<AuthStackParamList>>();

  if (Platform.OS !== "web") {
    return null;
  }

  return (
    <XStack justifyContent="center" alignItems="center" gap="$3" marginTop="$3" flexWrap="wrap">
      <Pressable onPress={() => navigation.navigate("PrivacyPolicy")} accessibilityRole="link">
        <Text color="#64748b" fontSize="$2" fontWeight="700">
          Privacy Policy
        </Text>
      </Pressable>
      <Text color="#cbd5e1" fontSize="$2">
        ·
      </Text>
      <Pressable onPress={() => navigation.navigate("ContentRights")} accessibilityRole="link">
        <Text color="#64748b" fontSize="$2" fontWeight="700">
          Content Rights
        </Text>
      </Pressable>
    </XStack>
  );
}
