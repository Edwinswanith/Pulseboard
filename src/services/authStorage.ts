import AsyncStorage from "@react-native-async-storage/async-storage";
import { UserProfile } from "./types";

const SESSION_KEY = "health_dashboard_session";

export type StoredSession = {
  token: string;
  user: UserProfile;
  phase: "onboarding" | "ready";
};

export function decodeJwtExpiry(token: string) {
  try {
    const payloadPart = token.split(".")[1];
    if (!payloadPart) return undefined;
    const normalized = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "===".slice((normalized.length + 3) % 4);
    const payload = JSON.parse(globalThis.atob(padded)) as { exp?: number };
    return payload.exp ? payload.exp * 1000 : undefined;
  } catch {
    return undefined;
  }
}

export function isTokenValid(token?: string) {
  if (!token) return false;
  const expiresAt = decodeJwtExpiry(token);
  return typeof expiresAt === "number" && expiresAt > Date.now();
}

export async function saveSession(session: StoredSession) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<StoredSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    const session = JSON.parse(raw) as StoredSession;
    if (!isTokenValid(session.token)) {
      await AsyncStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    await AsyncStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}
