import { ActivityEntry, HealthSyncPayload, HeartRateSample } from "./types";

function formatTime(hour: number, minute = 0) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function buildDemoHealthSyncPayload(): HealthSyncPayload {
  const date = new Date().toISOString().slice(0, 10);
  const heartRateSamples: HeartRateSample[] = [6, 9, 12, 15, 18, 21].map((hour, index) => ({
    time: formatTime(hour, index * 7),
    bpm: 58 + ((index * 5) % 40)
  }));
  const bpms = heartRateSamples.map((sample) => sample.bpm);
  const activities: ActivityEntry[] = [
    {
      id: `${date}-1`,
      title: "Outdoor Walk",
      time: formatTime(7, 15),
      durationMin: 28,
      distanceKm: 2.1,
      calories: 180
    }
  ];

  return {
    date,
    heartRateLatest: heartRateSamples[heartRateSamples.length - 1].bpm,
    heartRateMin: Math.min(...bpms),
    heartRateMax: Math.max(...bpms),
    heartRateAvg: Math.round(bpms.reduce((sum, bpm) => sum + bpm, 0) / bpms.length),
    steps: 8420,
    activeCalories: 420,
    distance: 5.2,
    oxygenSaturation: 98,
    sleepHours: 7.2,
    respiratoryRate: 16,
    source: "Demo Mode",
    syncedAt: new Date().toISOString(),
    heartRateSamples,
    activities
  };
}
