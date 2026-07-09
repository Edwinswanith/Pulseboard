import { DemoCapableProvider } from "./baseProvider";
import { readTodayReportFromHealthKit } from "./iosHealthKitReads";
import { HealthSyncPayload, PermissionStatus } from "./types";

export class IosHealthKitProvider extends DemoCapableProvider {
  private nativeModule: any;

  constructor() {
    super(
      "ios",
      "Apple Health",
      "Apple Watch data is read through Apple Health. Demo Mode is active until HealthKit is available and permissions are granted."
    );
  }

  async requestPermissions(): Promise<PermissionStatus> {
    try {
      this.nativeModule = require("@kingstinct/react-native-healthkit");
      if (!this.nativeModule.isHealthDataAvailable?.()) {
        this.permissionStatus = "unavailable";
        this.demoMode = true;
        return "unavailable";
      }
      await this.nativeModule.requestAuthorization?.([
        "HKQuantityTypeIdentifierHeartRate",
        "HKQuantityTypeIdentifierStepCount",
        "HKQuantityTypeIdentifierActiveEnergyBurned",
        "HKQuantityTypeIdentifierDistanceWalkingRunning",
        "HKQuantityTypeIdentifierOxygenSaturation",
        "HKQuantityTypeIdentifierRespiratoryRate",
        "HKCategoryTypeIdentifierSleepAnalysis",
        "HKWorkoutTypeIdentifier"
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
    return readTodayReportFromHealthKit(this.nativeModule);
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
