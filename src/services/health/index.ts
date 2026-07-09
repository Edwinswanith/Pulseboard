import { Platform } from "react-native";
import { AndroidHealthConnectProvider } from "./androidHealthConnect";
import { IosHealthKitProvider } from "./iosHealthKit";
import { WebDashboardProvider } from "./webDemoHealth";

export const healthProvider =
  Platform.OS === "android"
    ? new AndroidHealthConnectProvider()
    : Platform.OS === "ios"
      ? new IosHealthKitProvider()
      : new WebDashboardProvider();
