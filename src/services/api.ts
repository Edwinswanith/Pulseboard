import { NativeModules, Platform } from "react-native";
import { HealthSummary, HealthSyncPayload } from "./health/types";
import { DayReport, DaySummary, UserProfile } from "./types";

const REQUEST_TIMEOUT_MS = 15000;
const LOCAL_BACKEND_URL = "http://127.0.0.1:3001";

function isLocalExpoWebHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1";
}

function resolveApiUrl(): string {
  const configuredUrl = process.env.EXPO_PUBLIC_API_URL?.trim();
  const nativeDevServerUrl = getNativeDevServerBackendUrl();

  if (
    __DEV__ &&
    Platform.OS !== "web" &&
    configuredUrl?.includes("devtunnels.ms") &&
    nativeDevServerUrl
  ) {
    return nativeDevServerUrl;
  }

  if (Platform.OS === "web" && typeof window !== "undefined") {
    if (isLocalExpoWebHost(window.location.hostname)) {
      return LOCAL_BACKEND_URL;
    }

    if (!__DEV__) {
      return window.location.origin.replace(/\/$/, "");
    }
  }

  if (!__DEV__) {
    if (!configuredUrl) {
      throw new Error("EXPO_PUBLIC_API_URL must be set for native production builds.");
    }
    return configuredUrl.replace(/\/$/, "");
  }

  return (configuredUrl ?? nativeDevServerUrl ?? LOCAL_BACKEND_URL).replace(/\/$/, "");
}

const API_URL = resolveApiUrl();

function getNativeDevServerBackendUrl() {
  if (!__DEV__ || Platform.OS === "web") return undefined;
  const scriptURL = NativeModules.SourceCode?.scriptURL;
  if (typeof scriptURL !== "string") return undefined;

  try {
    const url = new URL(scriptURL);
    if (!url.hostname) return undefined;
    return `http://${url.hostname}:3001`;
  } catch {
    return undefined;
  }
}

function parseErrorMessage(status: number, body: string) {
  try {
    const parsed = JSON.parse(body) as { error?: string; message?: string };
    if (typeof parsed.error === "string" && parsed.error.trim()) return parsed.error;
    if (typeof parsed.message === "string" && parsed.message.trim()) return parsed.message;
  } catch {
    // Response body is plain text, not JSON.
  }
  return body.trim() || `Request failed: ${status}`;
}

function buildHttpError(status: number, body: string): Error {
  const detail = parseErrorMessage(status, body);
  if (status === 401) {
    return new Error(detail || "Invalid email or password.");
  }
  if (status >= 500) {
    return new Error(detail || "Server error. Please try again later.");
  }
  return new Error(detail);
}

function buildNetworkError(error: unknown): Error {
  if (error instanceof Error && error.name === "AbortError") {
    return new Error(
      `Request timed out after ${REQUEST_TIMEOUT_MS / 1000}s while calling ${API_URL}. Check that the backend is running and reachable.`
    );
  }

  if (error instanceof TypeError) {
    const tunnelUrl = process.env.EXPO_PUBLIC_API_URL ?? "";
    const usesTunnel = tunnelUrl.includes("devtunnels.ms");
    if (usesTunnel) {
      return new Error(
        `Cannot reach the API at ${API_URL}. Check your dev tunnel connection and confirm the backend is running.`
      );
    }
    return new Error(
      `Cannot reach the API at ${API_URL}. Check that the backend is running and reachable.`
    );
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error("Request failed.");
}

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
      throw buildHttpError(response.status, detail);
    }
    return response.json();
  } catch (error) {
    if (error instanceof Error && (error.name === "AbortError" || error instanceof TypeError)) {
      throw buildNetworkError(error);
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

export async function apiGoogleLogin(idToken: string) {
  return request<{ token: string; user: UserProfile }>("/api/auth/google", {
    method: "POST",
    body: JSON.stringify({ idToken })
  });
}

export async function apiAppleLogin(identityToken: string, fullName?: string) {
  return request<{ token: string; user: UserProfile }>("/api/auth/apple", {
    method: "POST",
    body: JSON.stringify({ identityToken, fullName })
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

export async function apiDeleteAccount(token?: string) {
  return request<{ deleted: true }>("/api/user/profile", {
    method: "DELETE",
    headers: token ? { Authorization: `Bearer ${token}` } : {}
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
