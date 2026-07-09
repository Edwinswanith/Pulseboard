export type PermissionStatus = "unknown" | "granted" | "denied" | "unavailable" | "demo";

export type HealthSource = "Apple Health" | "Health Connect" | "Web Dashboard" | "Demo Mode";

export type HealthSummary = {
  date: string;
  heartRateLatest: number;
  heartRateMin: number;
  heartRateMax: number;
  heartRateAvg: number;
  steps: number;
  activeCalories: number;
  distance: number;
  oxygenSaturation?: number;
  sleepHours?: number;
  respiratoryRate?: number;
  source: HealthSource;
  syncedAt: string;
};

export type HeartRatePoint = {
  time: string;
  bpm: number;
};

export type ActivityPoint = {
  date: string;
  steps: number;
  activeCalories: number;
  distance: number;
};

export type HeartRateSample = {
  time: string;
  bpm: number;
};

export type ActivityEntry = {
  id: string;
  title: string;
  time: string;
  durationMin: number;
  distanceKm?: number;
  calories?: number;
};

export type HealthSyncPayload = HealthSummary & {
  heartRateSamples: HeartRateSample[];
  activities?: ActivityEntry[];
};

export type DeviceStatus = {
  platform: "ios" | "android" | "web";
  sourceName: HealthSource;
  permissionStatus: PermissionStatus;
  lastSyncAt?: string;
  demoMode: boolean;
  message: string;
};

export type HealthProvider = {
  requestPermissions: () => Promise<PermissionStatus>;
  getPermissionStatus: () => Promise<PermissionStatus>;
  getTodaySummary: () => Promise<HealthSummary>;
  collectTodayReport: () => Promise<HealthSyncPayload>;
  getHeartRateHistory: (range?: "today" | "7d" | "30d") => Promise<HeartRatePoint[]>;
  getActivityHistory: (range?: "today" | "7d" | "30d") => Promise<ActivityPoint[]>;
  syncToBackend: (token?: string) => Promise<HealthSummary>;
  getDeviceStatus: () => Promise<DeviceStatus>;
  setDemoMode: (enabled: boolean) => void;
  isDemoMode: () => boolean;
};
