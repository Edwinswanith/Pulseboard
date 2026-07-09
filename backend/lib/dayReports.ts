import { StoredDayReport, getCollections } from "./store";
import { isDemoUser } from "./demoUser";

const activityTitles = ["Outdoor Walk", "Morning Run", "Cycling", "Yoga", "Strength Training"];

function isoDate(offsetDays: number) {
  const date = new Date();
  date.setDate(date.getDate() - offsetDays);
  return date.toISOString().slice(0, 10);
}

async function syncTodayHealthSummary(userId: string, report: StoredDayReport) {
  const { healthSummaries } = await getCollections();
  await healthSummaries.updateOne(
    { userId, date: report.date },
    {
      $set: {
        id: `${userId}-${report.date}`,
        userId,
        date: report.date,
        heartRateLatest: report.heartRateLatest,
        heartRateMin: report.heartRateMin,
        heartRateMax: report.heartRateMax,
        heartRateAvg: report.heartRateAvg,
        steps: report.steps,
        activeCalories: report.activeCalories,
        distance: report.distance,
        oxygenSaturation: report.oxygenSaturation,
        sleepHours: report.sleepHours,
        respiratoryRate: report.respiratoryRate,
        source: report.source,
        syncedAt: report.syncedAt
      }
    },
    { upsert: true }
  );
}

function formatTime(hour: number, minute = 0) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function buildDemoDayReport(userId: string, date: string, offset: number): StoredDayReport {
  const steps = 5400 + ((offset * 927) % 6400);
  const activeCalories = 280 + ((offset * 43) % 380);
  const distance = Number((3.1 + ((offset * 0.7) % 5.8)).toFixed(1));
  const oxygenSaturation = 96 + (offset % 4);
  const sleepHours = Number((6.5 + (offset % 3) * 0.5).toFixed(1));
  const respiratoryRate = 14 + (offset % 6);
  const heartRateSamples = [6, 9, 12, 15, 18, 21].map((hour, index) => ({
    time: formatTime(hour, index * 7),
    bpm: 58 + ((offset + index) * 5) % 40
  }));
  const bpms = heartRateSamples.map((sample) => sample.bpm);

  return {
    id: `${userId}-${date}`,
    userId,
    date,
    heartRateLatest: heartRateSamples[heartRateSamples.length - 1].bpm,
    heartRateMin: Math.min(...bpms),
    heartRateMax: Math.max(...bpms),
    heartRateAvg: Math.round(bpms.reduce((sum, bpm) => sum + bpm, 0) / bpms.length),
    steps,
    activeCalories,
    distance,
    oxygenSaturation,
    sleepHours,
    respiratoryRate,
    source: "Demo Mode",
    heartRateSamples,
    activities: [
      {
        id: `${date}-1`,
        title: activityTitles[offset % activityTitles.length],
        time: formatTime(7, 15),
        durationMin: 28 + (offset % 20),
        distanceKm: Number((2.1 + (offset % 3)).toFixed(2)),
        calories: 180 + (offset % 90)
      },
      {
        id: `${date}-2`,
        title: activityTitles[(offset + 2) % activityTitles.length],
        time: formatTime(18, 30),
        durationMin: 20 + (offset % 15),
        distanceKm: Number((1.4 + (offset % 2)).toFixed(2)),
        calories: 120 + (offset % 60)
      }
    ],
    syncedAt: new Date().toISOString()
  };
}

export async function ensureDemoDayReports(userId: string, days = 30) {
  if (!isDemoUser(userId)) return;

  const { dayReports, healthSummaries } = await getCollections();
  const existing = await dayReports.countDocuments({ userId });
  if (existing >= days) {
    const today = isoDate(0);
    const todayReport = await dayReports.findOne({ userId, date: today }, { projection: { _id: 0 } });
    if (todayReport) {
      const refreshed = buildDemoDayReport(userId, today, 0);
      if (
        todayReport.oxygenSaturation == null ||
        todayReport.sleepHours == null ||
        todayReport.respiratoryRate == null
      ) {
        await dayReports.updateOne(
          { userId, date: today },
          {
            $set: {
              oxygenSaturation: refreshed.oxygenSaturation,
              sleepHours: refreshed.sleepHours,
              respiratoryRate: refreshed.respiratoryRate
            }
          }
        );
        Object.assign(todayReport, {
          oxygenSaturation: refreshed.oxygenSaturation,
          sleepHours: refreshed.sleepHours,
          respiratoryRate: refreshed.respiratoryRate
        });
      }
      await syncTodayHealthSummary(userId, todayReport);
    }
    return;
  }

  const reports = Array.from({ length: days }, (_, index) =>
    buildDemoDayReport(userId, isoDate(index), index)
  );
  await dayReports.bulkWrite(
    reports.map((report) => ({
      updateOne: {
        filter: { userId: report.userId, date: report.date },
        update: { $setOnInsert: report },
        upsert: true
      }
    }))
  );

  const todayReport = reports[0];
  await syncTodayHealthSummary(userId, todayReport);
}

const DEVICE_SOURCES = new Set(["Apple Health", "Health Connect"]);

function isDeviceSource(source: string) {
  return DEVICE_SOURCES.has(source);
}

export async function upsertDayReportFromSummary(
  userId: string,
  summary: Omit<StoredDayReport, "id" | "userId" | "heartRateSamples" | "activities"> & {
    heartRateSamples?: StoredDayReport["heartRateSamples"];
    activities?: StoredDayReport["activities"];
  }
) {
  const { dayReports } = await getCollections();
  const existing = await dayReports.findOne({ userId, date: summary.date }, { projection: { _id: 0 } });
  const offset = Math.max(0, Math.floor((Date.now() - new Date(summary.date).getTime()) / (24 * 60 * 60 * 1000)));
  const fallback = buildDemoDayReport(userId, summary.date, offset);
  const fromDevice = isDeviceSource(summary.source);

  const report: StoredDayReport = {
    id: `${userId}-${summary.date}`,
    userId,
    date: summary.date,
    heartRateLatest: summary.heartRateLatest,
    heartRateMin: summary.heartRateMin,
    heartRateMax: summary.heartRateMax,
    heartRateAvg: summary.heartRateAvg,
    steps: summary.steps,
    activeCalories: summary.activeCalories,
    distance: summary.distance,
    oxygenSaturation: fromDevice
      ? summary.oxygenSaturation
      : summary.oxygenSaturation ?? existing?.oxygenSaturation ?? fallback.oxygenSaturation,
    sleepHours: fromDevice
      ? summary.sleepHours
      : summary.sleepHours ?? existing?.sleepHours ?? fallback.sleepHours,
    respiratoryRate: fromDevice
      ? summary.respiratoryRate
      : summary.respiratoryRate ?? existing?.respiratoryRate ?? fallback.respiratoryRate,
    source: summary.source,
    heartRateSamples: fromDevice
      ? summary.heartRateSamples ?? []
      : summary.heartRateSamples ?? existing?.heartRateSamples ?? fallback.heartRateSamples,
    activities: fromDevice
      ? summary.activities ?? []
      : summary.activities ?? existing?.activities ?? fallback.activities,
    syncedAt: summary.syncedAt
  };

  await dayReports.updateOne({ userId, date: summary.date }, { $set: report }, { upsert: true });
  return report;
}
