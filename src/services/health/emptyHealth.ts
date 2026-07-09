import { HealthSource, HealthSummary } from "./types";

export function emptyHealthSummary(source: HealthSource = "Web Dashboard"): HealthSummary {
  return {
    date: new Date().toISOString().slice(0, 10),
    heartRateLatest: 0,
    heartRateMin: 0,
    heartRateMax: 0,
    heartRateAvg: 0,
    steps: 0,
    activeCalories: 0,
    distance: 0,
    oxygenSaturation: 0,
    sleepHours: 0,
    respiratoryRate: 0,
    source,
    syncedAt: new Date().toISOString()
  };
}
