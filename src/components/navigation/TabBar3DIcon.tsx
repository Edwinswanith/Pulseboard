import React from "react";
import { Platform, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import type { LucideIcon } from "lucide-react-native";
import { MainTabParamList } from "../../navigation/types";

type TabBar3DIconProps = {
  Icon: LucideIcon;
  focused: boolean;
  tab: keyof MainTabParamList;
};

const activePalettes: Record<
  keyof MainTabParamList,
  { colors: [string, string, string]; shadow: string; icon: string }
> = {
  Home: {
    colors: ["#00958f", "#00afa5", "#13d5c9"],
    shadow: "rgba(0, 175, 165, 0.45)",
    icon: "#ffffff"
  },
  Heart: {
    colors: ["#e25570", "#ff6b81", "#ff9aa8"],
    shadow: "rgba(255, 107, 129, 0.45)",
    icon: "#ffffff"
  },
  Activity: {
    colors: ["#2563eb", "#3b82f6", "#60a5fa"],
    shadow: "rgba(59, 130, 246, 0.42)",
    icon: "#ffffff"
  },
  Profile: {
    colors: ["#7c3aed", "#8848f5", "#a78bfa"],
    shadow: "rgba(136, 72, 245, 0.42)",
    icon: "#ffffff"
  }
};

export function TabBar3DIcon({ Icon, focused, tab }: TabBar3DIconProps) {
  const palette = activePalettes[tab];

  if (!focused) {
    return (
      <View style={styles.inactiveWrap}>
        <LinearGradient colors={["#ffffff", "#eef2f7", "#e2e8f0"]} style={styles.inactiveFace}>
          <View style={styles.inactiveHighlight} />
          <Icon color="#64748b" size={20} strokeWidth={2.1} />
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={[styles.activeWrap, { shadowColor: palette.shadow }]}>
      <LinearGradient colors={palette.colors} style={styles.activeFace}>
        <View style={styles.activeHighlight} />
        <Icon
          color={palette.icon}
          size={20}
          strokeWidth={2.3}
          {...(tab === "Heart" ? { fill: palette.icon } : {})}
        />
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  inactiveWrap: {
    width: 42,
    height: 42,
    borderRadius: 14,
    shadowColor: "#94a3b8",
    shadowOpacity: 0.25,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3
  },
  inactiveFace: {
    flex: 1,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.85)",
    overflow: "hidden"
  },
  inactiveHighlight: {
    position: "absolute",
    top: 2,
    left: 6,
    right: 6,
    height: 10,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.55)"
  },
  activeWrap: {
    width: 44,
    height: 44,
    borderRadius: 15,
    shadowOpacity: Platform.OS === "android" ? 0.9 : 0.55,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    transform: [{ translateY: -2 }]
  },
  activeFace: {
    flex: 1,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    overflow: "hidden"
  },
  activeHighlight: {
    position: "absolute",
    top: 3,
    left: 7,
    right: 7,
    height: 11,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.28)"
  }
});
