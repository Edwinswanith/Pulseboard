import { Platform } from "react-native";
import { apiSyncHealth } from "./api";
import { healthProvider } from "./health";
import { HealthSummary } from "./health/types";
import { loadTodaySummary } from "./userHealth";

export async function persistDeviceHealth(token?: string): Promise<HealthSummary | null> {
  if (!token) return null;
  if (Platform.OS === "web" || healthProvider.isDemoMode()) {
    return loadTodaySummary(token);
  }

  const report = await healthProvider.collectTodayReport();
  await apiSyncHealth(report, token);
  return loadTodaySummary(token);
}
