import { apiGetToday } from "./api";
import { HealthSummary } from "./health/types";

export async function loadTodaySummary(token?: string): Promise<HealthSummary | null> {
  if (!token) return null;
  try {
    return await apiGetToday(token);
  } catch {
    return null;
  }
}

export function formatMetric(value?: number, unit = "") {
  if (value === undefined || value === null) return "--";
  return `${value.toLocaleString()}${unit}`;
}
