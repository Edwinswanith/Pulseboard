import { Platform } from "react-native";
import { apiSyncHealth } from "@/services/api";
import { buildDemoHealthSyncPayload } from "./demoHealthReport";
import { emptyHealthSummary } from "./emptyHealth";
import {
  DeviceStatus,
  HealthProvider,
  HealthSource,
  HealthSyncPayload,
  PermissionStatus
} from "./types";

export class DemoCapableProvider implements HealthProvider {
  protected permissionStatus: PermissionStatus = "unknown";
  protected demoMode = true;

  constructor(
    protected platform: "ios" | "android" | "web",
    protected realSource: HealthSource,
    protected unavailableMessage: string
  ) {}

  async requestPermissions(): Promise<PermissionStatus> {
    this.permissionStatus = "demo";
    this.demoMode = true;
    return this.permissionStatus;
  }

  async getPermissionStatus(): Promise<PermissionStatus> {
    return this.permissionStatus;
  }

  async getTodaySummary() {
    if (this.demoMode) {
      const report = buildDemoHealthSyncPayload();
      const { heartRateSamples: _heartRateSamples, activities: _activities, ...summary } = report;
      return summary;
    }
    return emptyHealthSummary(this.realSource);
  }

  async collectTodayReport(): Promise<HealthSyncPayload> {
    if (this.demoMode) {
      return buildDemoHealthSyncPayload();
    }
    const summary = await this.getTodaySummary();
    return {
      ...summary,
      heartRateSamples: [],
      activities: [],
      syncedAt: new Date().toISOString()
    };
  }

  async getHeartRateHistory(_range: "today" | "7d" | "30d" = "today") {
    if (this.demoMode) {
      return buildDemoHealthSyncPayload().heartRateSamples.map((sample) => ({
        time: sample.time,
        bpm: sample.bpm
      }));
    }
    return [];
  }

  async getActivityHistory(_range: "today" | "7d" | "30d" = "7d") {
    return [];
  }

  async syncToBackend(token?: string) {
    const report = await this.collectTodayReport();
    if (token) {
      try {
        await apiSyncHealth(report, token);
      } catch {
        // HealthKit/Health Connect data should still be usable locally if backend auth is unavailable.
      }
    }
    const { heartRateSamples: _heartRateSamples, activities: _activities, ...summary } = report;
    return { ...summary, syncedAt: new Date().toISOString() };
  }

  async getDeviceStatus(): Promise<DeviceStatus> {
    return {
      platform: this.platform,
      sourceName: this.demoMode ? "Demo Mode" : this.realSource,
      permissionStatus: this.permissionStatus,
      lastSyncAt: new Date().toISOString(),
      demoMode: this.demoMode,
      message: this.demoMode ? this.unavailableMessage : `${this.realSource} connected`
    };
  }

  isDemoMode() {
    return this.demoMode;
  }

  setDemoMode(enabled: boolean) {
    this.demoMode = enabled;
    this.permissionStatus = enabled ? "demo" : this.permissionStatus;
  }

  protected isNativePlatform(target: "ios" | "android") {
    return Platform.OS === target;
  }
}
