import { create } from "zustand";
import { DeviceStatus, HealthSummary } from "@/services/health/types";

type HealthState = {
  summary?: HealthSummary;
  status?: DeviceStatus;
  demoMode: boolean;
  setSummary: (summary: HealthSummary) => void;
  setStatus: (status: DeviceStatus) => void;
  setDemoMode: (demoMode: boolean) => void;
  reset: () => void;
};

export const useHealthStore = create<HealthState>((set) => ({
  demoMode: true,
  setSummary: (summary) => set({ summary }),
  setStatus: (status) => set({ status, demoMode: status.demoMode }),
  setDemoMode: (demoMode) => set({ demoMode }),
  reset: () => set({ summary: undefined, status: undefined, demoMode: true })
}));
