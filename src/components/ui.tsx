import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

export const colors = {
  bg: "#f6f8fb",
  surface: "#ffffff",
  text: "#17202a",
  muted: "#667085",
  border: "#d9e2ec",
  primary: "#0f766e",
  primaryDark: "#115e59",
  accent: "#c2410c",
  blue: "#2563eb",
  success: "#15803d"
};

export function Page({ children }: { children: React.ReactNode }) {
  return <View style={styles.page}>{children}</View>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Body({ children }: { children: React.ReactNode }) {
  return <Text style={styles.body}>{children}</Text>;
}

export function Button({
  children,
  onPress,
  variant = "primary"
}: {
  children: React.ReactNode;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
}) {
  return (
    <Pressable onPress={onPress} style={[styles.button, styles[`${variant}Button`]]}>
      <Text style={[styles.buttonText, variant !== "primary" && styles.secondaryButtonText]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
}) {
  return (
    <View style={styles.field}>
      <Label>{label}</Label>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === "email-address" ? "none" : "sentences"}
        style={styles.input}
        placeholderTextColor="#98a2b3"
      />
    </View>
  );
}

export function MetricCard({
  label,
  value,
  tone = "normal"
}: {
  label: string;
  value: string;
  tone?: "normal" | "large";
}) {
  return (
    <Card style={tone === "large" ? styles.largeMetric : styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={tone === "large" ? styles.metricValueLarge : styles.metricValue}>{value}</Text>
    </Card>
  );
}

export const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: "100%",
    maxWidth: 980,
    alignSelf: "center",
    padding: 20,
    gap: 16
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    shadowColor: "#101828",
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 }
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    lineHeight: 34
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 6
  },
  body: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22
  },
  button: {
    minHeight: 48,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderWidth: 1
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    borderColor: colors.border
  },
  ghostButton: {
    backgroundColor: "transparent",
    borderColor: "transparent"
  },
  buttonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "800"
  },
  secondaryButtonText: {
    color: colors.primaryDark
  },
  field: {
    gap: 2
  },
  input: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    color: colors.text,
    backgroundColor: "#ffffff"
  },
  metric: {
    flex: 1,
    minWidth: 150
  },
  largeMetric: {
    minHeight: 150,
    justifyContent: "center"
  },
  metricLabel: {
    color: colors.muted,
    fontWeight: "700"
  },
  metricValue: {
    color: colors.text,
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8
  },
  metricValueLarge: {
    color: colors.accent,
    fontSize: 54,
    fontWeight: "900",
    marginTop: 8
  }
});
