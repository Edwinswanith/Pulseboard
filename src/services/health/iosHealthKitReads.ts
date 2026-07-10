import { ActivityEntry, HealthSyncPayload, HeartRateSample } from "./types";
import { emptyHealthSummary } from "./emptyHealth";

function startOfToday() {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return { start, now };
}

function startOfSleepWindow(now: Date) {
  const start = new Date(now);
  start.setHours(start.getHours() - 18);
  return start;
}

function formatSampleTime(value: string | Date) {
  return new Date(value).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

function normalizePercent(value: number) {
  if (!value) return 0;
  return value <= 1 ? Math.round(value * 100) : Math.round(value);
}

function durationWithinWindow(
  sample: { startDate: string | Date; endDate: string | Date },
  from: Date,
  to: Date
) {
  const startMs = Math.max(new Date(sample.startDate).getTime(), from.getTime());
  const endMs = Math.min(new Date(sample.endDate).getTime(), to.getTime());
  return Math.max(0, endMs - startMs);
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

export async function readTodayReportFromHealthKit(nativeModule: any): Promise<HealthSyncPayload> {
  const base = emptyHealthSummary("Apple Health");
  const { start, now } = startOfToday();

  try {
    const {
      HKQuantityTypeIdentifier,
      HKCategoryTypeIdentifier,
      HKCategoryValueSleepAnalysis,
      HKStatisticsOptions,
      queryStatisticsForQuantity,
      queryQuantitySamples,
      queryCategorySamples,
      queryWorkoutSamples
    } = nativeModule;

    const sumQuantity = async (identifier: string, unit?: string) => {
      try {
        const stats = await queryStatisticsForQuantity(
          identifier,
          [HKStatisticsOptions?.cumulativeSum ?? "cumulativeSum"],
          start,
          now,
          unit
        );
        return stats.sumQuantity?.quantity ?? 0;
      } catch {
        return 0;
      }
    };

    const averageQuantity = async (identifier: string, unit?: string) => {
      try {
        const stats = await queryStatisticsForQuantity(
          identifier,
          [HKStatisticsOptions?.discreteAverage ?? "discreteAverage"],
          start,
          now,
          unit
        );
        return stats.averageQuantity?.quantity ?? stats.mostRecentQuantity?.quantity ?? 0;
      } catch {
        return 0;
      }
    };

    const latestQuantity = async (identifier: string, unit?: string) => {
      try {
        const samples = await queryQuantitySamples(identifier, {
          from: start,
          to: now,
          ascending: true,
          unit
        });
        const latest = samples[samples.length - 1];
        return latest?.quantity ?? 0;
      } catch {
        return 0;
      }
    };

    const steps = Math.round(await sumQuantity(HKQuantityTypeIdentifier.stepCount, "count"));
    const activeCalories = Math.round(
      await sumQuantity(HKQuantityTypeIdentifier.activeEnergyBurned, "kcal")
    );
    const distanceMeters = await sumQuantity(HKQuantityTypeIdentifier.distanceWalkingRunning, "m");
    const distance = Number((distanceMeters / 1000).toFixed(2));
    const latestOxygenSaturation = await latestQuantity(
      HKQuantityTypeIdentifier.oxygenSaturation,
      "%"
    );
    const oxygenSaturation = normalizePercent(
      latestOxygenSaturation ||
        (await averageQuantity(HKQuantityTypeIdentifier.oxygenSaturation, "%"))
    );
    const respiratoryRate = Math.round(
      await averageQuantity(HKQuantityTypeIdentifier.respiratoryRate, "count/min")
    );

    let heartRateSamples: HeartRateSample[] = [];
    try {
      const samples = await queryQuantitySamples(HKQuantityTypeIdentifier.heartRate, {
        from: start,
        to: now,
        ascending: true,
        unit: "count/min"
      });
      heartRateSamples = samples
        .map((sample: { startDate: string | Date; quantity: number }) => ({
          time: formatSampleTime(sample.startDate),
          bpm: Math.round(sample.quantity)
        }))
        .filter((sample: HeartRateSample) => sample.bpm > 0);
    } catch {
      heartRateSamples = [];
    }

    let sleepHours = 0;
    try {
      const sleepStart = startOfSleepWindow(now);
      const sleepSamples = await queryCategorySamples(HKCategoryTypeIdentifier.sleepAnalysis, {
        from: sleepStart,
        to: now,
        ascending: true
      });
      const asleepValues = new Set([
        HKCategoryValueSleepAnalysis?.asleepUnspecified ?? 1,
        HKCategoryValueSleepAnalysis?.asleepCore ?? 3,
        HKCategoryValueSleepAnalysis?.asleepDeep ?? 4,
        HKCategoryValueSleepAnalysis?.asleepREM ?? 5
      ]);
      const inBedValue = HKCategoryValueSleepAnalysis?.inBed ?? 0;
      const asleepMs = sleepSamples.reduce(
        (
          total: number,
          sample: { value: number; startDate: string | Date; endDate: string | Date }
        ) => {
          if (!asleepValues.has(sample.value)) return total;
          return total + durationWithinWindow(sample, sleepStart, now);
        },
        0
      );
      const inBedMs = sleepSamples.reduce(
        (
          total: number,
          sample: { value: number; startDate: string | Date; endDate: string | Date }
        ) => {
          if (sample.value !== inBedValue) return total;
          return total + durationWithinWindow(sample, sleepStart, now);
        },
        0
      );
      const sleepMs = asleepMs || inBedMs;
      sleepHours = Number((sleepMs / 3_600_000).toFixed(1));
    } catch {
      sleepHours = 0;
    }

    let activities: ActivityEntry[] = [];
    try {
      const workouts = await queryWorkoutSamples({
        from: start,
        to: now,
        ascending: true,
        energyUnit: "kcal",
        distanceUnit: "m"
      });
      activities = workouts.map((workout: any, index: number) => ({
        id: workout.uuid ?? `${base.date}-${index + 1}`,
        title: workout.workoutActivityType?.name ?? "Workout",
        time: formatSampleTime(workout.startDate),
        durationMin: Math.max(1, Math.round((workout.duration ?? 0) / 60)),
        distanceKm:
          workout.totalDistance?.quantity != null
            ? Number((workout.totalDistance.quantity / 1000).toFixed(2))
            : undefined,
        calories:
          workout.totalEnergyBurned?.quantity != null
            ? Math.round(workout.totalEnergyBurned.quantity)
            : undefined
      }));
    } catch {
      activities = [];
    }

    const heartRate = summarizeHeartRate(heartRateSamples);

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
