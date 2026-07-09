import { ActivityEntry, HealthSyncPayload, HeartRateSample } from "./types";
import { emptyHealthSummary } from "./emptyHealth";

function todayRange() {
  const end = new Date();
  const start = new Date(end);
  start.setHours(0, 0, 0, 0);
  return {
    start,
    end,
    startISO: start.toISOString(),
    endISO: end.toISOString()
  };
}

function formatSampleTime(value: string) {
  return new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function summarizeHeartRate(samples: HeartRateSample[]) {
  const bpms = samples.map((sample) => sample.bpm).filter((bpm) => bpm > 0);
  if (!bpms.length) {
    return { heartRateLatest: 0, heartRateMin: 0, heartRateMax: 0, heartRateAvg: 0 };
  }
  return {
    heartRateLatest: bpms[bpms.length - 1],
    heartRateMin: Math.min(...bpms),
    heartRateMax: Math.max(...bpms),
    heartRateAvg: Math.round(bpms.reduce((sum, bpm) => sum + bpm, 0) / bpms.length)
  };
}

export async function readTodayReportFromHealthConnect(nativeModule: any): Promise<HealthSyncPayload> {
  const base = emptyHealthSummary("Health Connect");
  const { startISO, endISO } = todayRange();
  const timeRangeFilter = {
    operator: "between" as const,
    startTime: startISO,
    endTime: endISO
  };

  try {
    const { aggregateRecord, readRecords } = nativeModule;

    const stepsResult = await aggregateRecord({
      recordType: "Steps",
      timeRangeFilter
    });
    const steps = Math.round(stepsResult?.COUNT_TOTAL ?? 0);

    const caloriesResult = await aggregateRecord({
      recordType: "ActiveCaloriesBurned",
      timeRangeFilter
    });
    const activeCalories = Math.round(caloriesResult?.ACTIVE_CALORIES_TOTAL?.inKilocalories ?? 0);

    const distanceResult = await aggregateRecord({
      recordType: "Distance",
      timeRangeFilter
    });
    const distance = Number((distanceResult?.DISTANCE?.inKilometers ?? 0).toFixed(2));

    const heartRateResult = await aggregateRecord({
      recordType: "HeartRate",
      timeRangeFilter
    });

    let heartRateSamples: HeartRateSample[] = [];
    try {
      const heartRateRecords = await readRecords("HeartRate", { timeRangeFilter });
      heartRateSamples = (heartRateRecords?.records ?? [])
        .flatMap((record: { samples?: { time: string; beatsPerMinute: number }[] }) =>
          (record.samples ?? []).map((sample) => ({
            time: formatSampleTime(sample.time),
            bpm: Math.round(sample.beatsPerMinute)
          }))
        )
        .filter((sample: HeartRateSample) => sample.bpm > 0);
    } catch {
      heartRateSamples = [];
    }

    let oxygenSaturation = 0;
    try {
      const spo2Records = await readRecords("OxygenSaturation", { timeRangeFilter });
      const latest = (spo2Records?.records ?? []).at(-1) as { percentage?: number } | undefined;
      oxygenSaturation = Math.round(latest?.percentage ?? 0);
    } catch {
      oxygenSaturation = 0;
    }

    let respiratoryRate = 0;
    try {
      const respiratoryRecords = await readRecords("RespiratoryRate", { timeRangeFilter });
      const latest = (respiratoryRecords?.records ?? []).at(-1) as { rate?: number } | undefined;
      respiratoryRate = Math.round(latest?.rate ?? 0);
    } catch {
      respiratoryRate = 0;
    }

    let sleepHours = 0;
    try {
      const sleepResult = await aggregateRecord({
        recordType: "SleepSession",
        timeRangeFilter
      });
      sleepHours = Number(((sleepResult?.SLEEP_DURATION_TOTAL ?? 0) / 3_600_000).toFixed(1));
    } catch {
      sleepHours = 0;
    }

    let activities: ActivityEntry[] = [];
    try {
      const sessions = await readRecords("ExerciseSession", { timeRangeFilter });
      activities = (sessions?.records ?? []).map((session: any, index: number) => {
        const startTime = new Date(session.startTime).getTime();
        const endTime = new Date(session.endTime).getTime();
        return {
          id: session.metadata?.id ?? `${base.date}-${index + 1}`,
          title: session.title ?? "Exercise",
          time: formatSampleTime(session.startTime),
          durationMin: Math.max(1, Math.round((endTime - startTime) / 60_000))
        };
      });
    } catch {
      activities = [];
    }

    const heartRateFromSamples = summarizeHeartRate(heartRateSamples);
    const heartRate =
      heartRateSamples.length > 0
        ? heartRateFromSamples
        : {
            heartRateLatest: Math.round(heartRateResult?.BPM_MAX ?? 0),
            heartRateMin: Math.round(heartRateResult?.BPM_MIN ?? 0),
            heartRateMax: Math.round(heartRateResult?.BPM_MAX ?? 0),
            heartRateAvg: Math.round(heartRateResult?.BPM_AVG ?? 0)
          };

    return {
      ...base,
      ...heartRate,
      steps,
      activeCalories,
      distance,
      oxygenSaturation,
      sleepHours,
      respiratoryRate,
      heartRateSamples,
      activities,
      syncedAt: new Date().toISOString()
    };
  } catch {
    return {
      ...base,
      heartRateSamples: [],
      activities: []
    };
  }
}
