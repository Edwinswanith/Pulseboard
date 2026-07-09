import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Text, XStack } from "tamagui";

type Option<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange
}: SegmentedControlProps<T>) {
  return (
    <XStack backgroundColor="#eef5f8" borderRadius="$full" padding="$1" gap="$1">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            <Text
              color={active ? "white" : "$colorMuted"}
              fontSize="$2"
              fontWeight="800"
              textAlign="center"
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </XStack>
  );
}

const styles = StyleSheet.create({
  segment: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 999,
    alignItems: "center"
  },
  segmentActive: {
    backgroundColor: "#00afa5"
  }
});
