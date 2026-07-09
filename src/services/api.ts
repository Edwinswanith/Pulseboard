import { HealthSummary, HealthSyncPayload } from "./health/types";
import { DayReport, DaySummary, UserProfile } from "./types";

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3001").replace(/\/$/, "");
const REQUEST_TIMEOUT_MS = 8000;

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers ?? {})
      }
    });
    if (!response.ok) {
      const detail = await response.text();
      throw new Error(detail || `Request failed: ${response.status}`);
    }
    return response.json();
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error(`Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s`);
    }
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function apiRegister(email: string, password: string) {
  return request<{ token: string; user: UserProfile }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function apiLogin(email: string, password: string) {
  return request<{ token: string; user: UserProfile }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password })
  });
}

export async function apiGetProfile(token?: string) {
  return request<UserProfile>("/api/user/profile", {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

export async function apiUpdateProfile(profile: UserProfile, token?: string) {
  return request<UserProfile>("/api/user/profile", {
    method: "PUT",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(profile)
  });
}

export async function apiSyncHealth(summary: HealthSyncPayload, token?: string) {
  return request<HealthSummary>("/api/health/sync", {
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(summary)
  });
}

export async function apiGetToday(token?: string) {
  return request<HealthSummary | null>("/api/health/today", {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

export async function apiGetHistory(range: "today" | "7d" | "30d" | "90d", token?: string) {
  return request<DaySummary[]>(`/api/health/history?range=${range}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}

export async function apiGetDayReport(date: string, token?: string) {
  return request<DayReport>(`/api/health/day?date=${encodeURIComponent(date)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  });
}
