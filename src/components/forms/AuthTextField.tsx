import React, { useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Eye, EyeOff, Lock, Mail } from "lucide-react-native";
import { Text, YStack } from "tamagui";

type AuthTextFieldProps<T extends FieldValues> = {
  name: Path<T>;
  control: Control<T>;
  label: string;
  type: "email" | "password";
  placeholder?: string;
};

export function AuthTextField<T extends FieldValues>({
  name,
  control,
  label,
  type,
  placeholder
}: AuthTextFieldProps<T>) {
  const [visible, setVisible] = useState(false);
  const Icon = type === "email" ? Mail : Lock;
  const secure = type === "password" && !visible;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange, onBlur }, fieldState: { error } }) => (
        <YStack gap="$1">
          <View style={[styles.field, error && styles.fieldError]}>
            <Icon color="#7b8aa3" size={22} strokeWidth={2} />
            <TextInput
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              placeholder={placeholder ?? label}
              secureTextEntry={secure}
              keyboardType={type === "email" ? "email-address" : "default"}
              autoCapitalize="none"
              autoCorrect={false}
              placeholderTextColor="#7b8aa3"
              style={styles.input}
            />
            {type === "password" ? (
              <Pressable
                onPress={() => setVisible((next) => !next)}
                accessibilityRole="button"
                accessibilityLabel={visible ? "Hide password" : "Show password"}
                hitSlop={10}
              >
                {visible ? (
                  <EyeOff color="#7b8aa3" size={22} strokeWidth={2} />
                ) : (
                  <Eye color="#7b8aa3" size={22} strokeWidth={2} />
                )}
              </Pressable>
            ) : null}
          </View>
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

const styles = StyleSheet.create({
  field: {
    width: "100%",
    minHeight: 64,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "rgba(0, 175, 165, 0.12)",
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    shadowColor: "rgba(13, 60, 72, 0.13)",
    shadowOpacity: 1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 9 },
    elevation: 4
  },
  fieldError: {
    borderColor: "#dc2626"
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontSize: 16,
    color: "#111827",
    paddingVertical: 0
  }
});
