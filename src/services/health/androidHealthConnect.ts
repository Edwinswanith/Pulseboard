import { DemoCapableProvider } from "./baseProvider";
import { readTodayReportFromHealthConnect } from "./androidHealthConnectReads";
import { HealthSyncPayload, PermissionStatus } from "./types";

export class AndroidHealthConnectProvider extends DemoCapableProvider {
  private nativeModule: any;

  constructor() {
    super(
      "android",
      "Health Connect",
      "Android data is read through Health Connect. Demo Mode is active until Health Connect is available and permissions are granted."
    );
  }

  async requestPermissions(): Promise<PermissionStatus> {
    try {
      this.nativeModule = require("react-native-health-connect");
      const initialized = await this.nativeModule.initialize();
      if (!initialized) {
        this.permissionStatus = "unavailable";
        this.demoMode = true;
        return "unavailable";
      }
      await this.nativeModule.requestPermission([
        { accessType: "read", recordType: "HeartRate" },
        { accessType: "read", recordType: "Steps" },
        { accessType: "read", recordType: "ActiveCaloriesBurned" },
        { accessType: "read", recordType: "Distance" },
        { accessType: "read", recordType: "OxygenSaturation" },
        { accessType: "read", recordType: "RespiratoryRate" },
        { accessType: "read", recordType: "SleepSession" },
        { accessType: "read", recordType: "ExerciseSession" }
      ]);
      this.permissionStatus = "granted";
      this.demoMode = false;
      return "granted";
    } catch {
      this.permissionStatus = "demo";
      this.demoMode = true;
      return "demo";
    }
  }

  async getTodaySummary() {
    if (this.demoMode || !this.nativeModule) {
      return super.getTodaySummary();
    }
    const report = await this.collectTodayReport();
    const { heartRateSamples: _heartRateSamples, activities: _activities, ...summary } = report;
    return summary;
  }

  async collectTodayReport(): Promise<HealthSyncPayload> {
    if (this.demoMode || !this.nativeModule) {
      return super.collectTodayReport();
    }
    return readTodayReportFromHealthConnect(this.nativeModule);
  }

  async getHeartRateHistory(range: "today" | "7d" | "30d" = "today") {
    if (this.demoMode || !this.nativeModule) {
      return super.getHeartRateHistory(range);
    }
    const report = await this.collectTodayReport();
    return report.heartRateSamples.map((sample) => ({
      time: sample.time,
      bpm: sample.bpm
    }));
  }
}
