import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ConnectDeviceScreen } from "../screens/ConnectDeviceScreen";
import { MainStackParamList } from "./types";
import { MainTabs } from "./MainTabs";

const Stack = createNativeStackNavigator<MainStackParamList>();

export function MainStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={MainTabs} />
      <Stack.Screen name="ConnectDevice" component={ConnectDeviceScreen} />
    </Stack.Navigator>
  );
}
