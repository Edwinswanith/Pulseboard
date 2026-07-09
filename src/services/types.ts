export type UserProfile = {
  id?: string;
  name: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  height: string;
  weight: string;
  onboardingComplete?: boolean;
};

export type DaySummary = {
  id: string;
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
  source: string;
  syncedAt: string;
};

export type DayActivityEntry = {
  id: string;
  title: string;
  time: string;
  durationMin: number;
  distanceKm?: number;
  calories?: number;
};

export type DayHeartRateSample = {
  time: string;
  bpm: number;
};

export type DayReport = DaySummary & {
  heartRateSamples: DayHeartRateSample[];
  activities: DayActivityEntry[];
};
