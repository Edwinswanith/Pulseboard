import React from "react";
import { Pressable, StyleSheet } from "react-native";
import { Settings } from "lucide-react-native";

type HeaderIconButtonProps = {
  children?: React.ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function HeaderIconButton({
  children,
  onPress,
  accessibilityLabel = "Settings"
}: HeaderIconButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.button, pressed && { opacity: 0.72 }]}
    >
      {children ?? <Settings color="#526078" size={19} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    shadowColor: "rgba(13, 60, 72, 0.12)",
    shadowOpacity: 1,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  }
});
