import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ActivityHistoryScreen } from "../screens/ActivityHistoryScreen";
import { DayDetailScreen } from "../screens/DayDetailScreen";
import { HistoryStackParamList } from "./types";

const Stack = createNativeStackNavigator<HistoryStackParamList>();

export function HistoryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HistoryList" component={ActivityHistoryScreen} />
      <Stack.Screen name="DayDetail" component={DayDetailScreen} />
    </Stack.Navigator>
  );
}
