import { HeartRatePoint } from "./health/types";
import { DaySummary } from "./types";

export type HeartRateChartRange = "today" | "7d" | "30d" | "90d";

function parseDay(iso: string) {
  return new Date(`${iso}T12:00:00`);
}

function formatRangeLabel(start: Date, end: Date) {
  const startMonth = start.toLocaleDateString(undefined, { month: "short" });
  const endMonth = end.toLocaleDateString(undefined, { month: "short" });

  if (startMonth === endMonth) {
    return `${start.getDate()}-${end.getDate()} ${startMonth}`;
  }

  return `${start.getDate()} ${startMonth}-${end.getDate()} ${endMonth}`;
}

function bucketDays(range: HeartRateChartRange) {
  if (range === "30d") return 5;
  if (range === "90d") return 10;
  return 1;
}

function bucketHistory(history: DaySummary[], bucketSize: number): HeartRatePoint[] {
  const sorted = [...history].reverse();
  const buckets: HeartRatePoint[] = [];

  for (let index = 0; index < sorted.length; index += bucketSize) {
    const chunk = sorted.slice(index, index + bucketSize);
    if (chunk.length === 0) continue;

    const avgBpm = Math.round(
      chunk.reduce((total, day) => total + day.heartRateAvg, 0) / chunk.length
    );
    const start = parseDay(chunk[0].date);
    const end = parseDay(chunk[chunk.length - 1].date);

    buckets.push({
      bpm: avgBpm,
      time: formatRangeLabel(start, end)
    });
  }

  return buckets;
}

export function buildHeartRateRangePoints(
  history: DaySummary[],
  range: HeartRateChartRange
): HeartRatePoint[] {
  if (range === "7d") {
    return [...history]
      .reverse()
      .map((day) => ({
        bpm: day.heartRateAvg,
        time: parseDay(day.date).toLocaleDateString(undefined, { weekday: "short" })
      }));
  }

  if (range === "30d" || range === "90d") {
    return bucketHistory(history, bucketDays(range));
  }

  return history.map((day) => ({
    bpm: day.heartRateAvg,
    time: parseDay(day.date).toLocaleDateString(undefined, { weekday: "short" })
  }));
}
