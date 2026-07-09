import React from "react";
import { Check } from "lucide-react-native";
import { Text, XStack, YStack, useTheme } from "tamagui";

type Option<T extends string> = { value: T; label: string };

type FilterOptionListProps<T extends string> = {
  title: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function FilterOptionList<T extends string>({
  title,
  options,
  value,
  onChange
}: FilterOptionListProps<T>) {
  const theme = useTheme();

  return (
    <YStack gap="$2">
      <Text fontSize="$5" fontWeight="700" color="$color">
        {title}
      </Text>
      {options.map((option) => (
        <XStack
          key={option.value}
          onPress={() => onChange(option.value)}
          justifyContent="space-between"
          alignItems="center"
          paddingVertical="$2"
          minHeight={44}
          accessibilityRole="radio"
          accessibilityState={{ selected: value === option.value }}
          accessibilityLabel={option.label}
        >
          <Text fontSize="$4" color="$color">
            {option.label}
          </Text>
          {value === option.value ? <Check size={18} color={theme.accent?.val} /> : null}
        </XStack>
      ))}
    </YStack>
  );
}
