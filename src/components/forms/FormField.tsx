import React from "react";
import { KeyboardTypeOptions } from "react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Input, Label, Text, YStack } from "tamagui";

type FormFieldProps<T extends FieldValues> = {
  label: string;
  name: Path<T>;
  control: Control<T>;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
};

export function FormField<T extends FieldValues>({
  label,
  name,
  control,
  placeholder,
  secureTextEntry,
  keyboardType
}: FormFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <YStack gap="$1">
          <Label fontSize="$3" fontWeight="700" color="$color">
            {label}
          </Label>
          <Input
            width="100%"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            placeholder={placeholder}
            secureTextEntry={secureTextEntry}
            keyboardType={keyboardType}
            autoCapitalize={keyboardType === "email-address" ? "none" : undefined}
            backgroundColor="$surface"
            borderColor={error ? "$danger" : "$borderColor"}
            borderRadius="$4"
            fontSize="$4"
            minHeight={52}
            paddingHorizontal="$3"
            color="$color"
            placeholderTextColor="$colorMuted"
          />
          {error ? (
            <Text color="$danger" fontSize="$2">
              {error.message}
            </Text>
          ) : null}
        </YStack>
      )}
    />
  );
}
