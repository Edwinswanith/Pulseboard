import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Platform } from "react-native";
import { Heart, Home, List, User } from "lucide-react-native";
import { useTheme } from "tamagui";
import { TabBar3DIcon } from "../components/navigation/TabBar3DIcon";
import { HeartRateHistoryScreen } from "../screens/HeartRateHistoryScreen";
import { HomeDashboard } from "../screens/HomeDashboard";
import { ProfileScreen } from "../screens/ProfileScreen";
import { HistoryStack } from "./HistoryStack";
import { MainTabParamList } from "./types";

const Tab = createBottomTabNavigator<MainTabParamList>();

const icons: Record<keyof MainTabParamList, typeof Home> = {
  Home,
  Heart,
  Activity: List,
  Profile: User
};

const labels: Record<keyof MainTabParamList, string> = {
  Home: "Dashboard",
  Heart: "Heart Rate",
  Activity: "History",
  Profile: "Profile"
};

const activeLabelColors: Record<keyof MainTabParamList, string> = {
  Home: "#00958f",
  Heart: "#e25570",
  Activity: "#2563eb",
  Profile: "#7c3aed"
};

export function MainTabs() {
  const theme = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: activeLabelColors[route.name as keyof MainTabParamList],
        tabBarInactiveTintColor: "#94a3b8",
        tabBarLabel: labels[route.name as keyof MainTabParamList],
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
          paddingBottom: Platform.OS === "ios" ? 0 : 4
        },
        tabBarStyle: {
          backgroundColor: theme.surface?.val,
          borderTopColor: "transparent",
          borderRadius: 22,
          height: Platform.OS === "web" ? 74 : 78,
          marginHorizontal: 16,
          marginBottom: 12,
          paddingTop: 8,
          paddingBottom: Platform.OS === "ios" ? 14 : 8,
          position: "absolute" as const,
          shadowColor: theme.shadowColor?.val,
          shadowOpacity: 1,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8
        },
        tabBarIcon: ({ focused }) => {
          const tab = route.name as keyof MainTabParamList;
          const Icon = icons[tab];
          return <TabBar3DIcon Icon={Icon} focused={focused} tab={tab} />;
        }
      })}
    >
      <Tab.Screen name="Home" component={HomeDashboard} />
      <Tab.Screen name="Heart" component={HeartRateHistoryScreen} />
      <Tab.Screen name="Activity" component={HistoryStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
