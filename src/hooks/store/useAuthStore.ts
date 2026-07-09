import { create } from "zustand";
import { UserProfile } from "@/services/types";
import { apiGetProfile } from "@/services/api";
import { clearSession, loadSession, saveSession } from "@/services/authStorage";
import { useHealthStore } from "./useHealthStore";

export type AuthPhase = "booting" | "signedOut" | "onboarding" | "ready";

type AuthState = {
  phase: AuthPhase;
  token?: string;
  user?: UserProfile;
  hydrate: () => Promise<void>;
  setAuth: (token: string, user: UserProfile) => Promise<void>;
  setUser: (user: UserProfile) => void;
  completeSetup: () => Promise<void>;
  logout: () => Promise<void>;
};

function resolvePhase(user?: UserProfile): AuthPhase {
  return user?.onboardingComplete ? "ready" : "onboarding";
}

async function persist(state: Pick<AuthState, "token" | "user" | "phase">) {
  if (state.token && state.user && (state.phase === "onboarding" || state.phase === "ready")) {
    await saveSession({ token: state.token, user: state.user, phase: state.phase });
    return;
  }
  await clearSession();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  phase: "booting",
  hydrate: async () => {
    const session = await loadSession();
    if (!session) {
      set({ phase: "signedOut", token: undefined, user: undefined });
      return;
    }

    const cachedPhase = resolvePhase(session.user);
    set({ token: session.token, user: session.user, phase: cachedPhase });

    try {
      const user = await apiGetProfile(session.token);
      const phase = resolvePhase(user);
      set({ token: session.token, user, phase });
      await persist(get());
    } catch {
      // Keep cached session so the app opens offline or when the API is slow.
    }
  },
  setAuth: async (token, user) => {
    useHealthStore.getState().reset();
    const phase = resolvePhase(user);
    set({ token, user, phase });
    await persist(get());
  },
  setUser: (user) => {
    const phase = resolvePhase(user);
    set({ user, phase });
    void persist(get());
  },
  completeSetup: async () => {
    const current = get().user;
    if (current) {
      set({ user: { ...current, onboardingComplete: true }, phase: "ready" });
    } else {
      set({ phase: "ready" });
    }
    await persist(get());
  },
  logout: async () => {
    useHealthStore.getState().reset();
    set({ token: undefined, user: undefined, phase: "signedOut" });
    await clearSession();
  }
}));
