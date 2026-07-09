import { HealthSummary } from "./health/types";
import { UserProfile } from "./types";

export type BmiStatus = "Underweight" | "Normal" | "Overweight" | "Obese";
export type ScoreRating = "Excellent" | "Good" | "Average" | "Needs Improvement" | "Poor";

export type WellnessProfile = {
  age: number;
  gender: "male" | "female" | "other";
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiStatus: BmiStatus;
  bmr: number;
};

export type WellnessTargets = {
  steps: number;
  calories: number;
  distanceKm: number;
  activeMinutes: number;
  sleepHoursMin: number;
  sleepHoursMax: number;
  heartRateMin: number;
  heartRateMax: number;
  oxygenMin: number;
  respiratoryMin: number;
  respiratoryMax: number;
};

export type WellnessScores = {
  activity: number;
  sleep: number;
  heart: number;
  oxygen: number;
  respiratory: number;
  recovery: number;
  health: number;
  rating: ScoreRating;
};

export type WellnessAssessment = {
  profile: WellnessProfile;
  targets: WellnessTargets;
  scores: WellnessScores;
  insights: string[];
};

const fallbackProfile = {
  age: 30,
  gender: "other" as const,
  heightCm: 170,
  weightKg: 70
};

export function buildWellnessAssessment({
  user,
  summary,
  activeMinutes,
  sevenDayHeartRateAvg,
  thirtyDayHeartRateAvg
}: {
  user?: UserProfile;
  summary?: Partial<HealthSummary>;
  activeMinutes: number;
  sevenDayHeartRateAvg?: number;
  thirtyDayHeartRateAvg?: number;
}): WellnessAssessment {
  const profile = buildWellnessProfile(user);
  const targets = buildTargets(profile);
  const scores = buildScores({
    summary,
    targets,
    activeMinutes,
    sevenDayHeartRateAvg,
    thirtyDayHeartRateAvg
  });

  return {
    profile,
    targets,
    scores,
    insights: buildInsights({ summary, targets, scores, sevenDayHeartRateAvg })
  };
}

export function buildWellnessProfile(user?: UserProfile): WellnessProfile {
  const age = calculateAge(user?.dateOfBirth) ?? fallbackProfile.age;
  const gender = normalizeGender(user?.gender);
  const heightCm = parseNumber(user?.height) ?? fallbackProfile.heightCm;
  const weightKg = parseNumber(user?.weight) ?? fallbackProfile.weightKg;
  const bmi = calculateBmi(heightCm, weightKg);

  return {
    age,
    gender,
    heightCm,
    weightKg,
    bmi,
    bmiStatus: classifyBmi(bmi),
    bmr: calculateBmr({ age, gender, heightCm, weightKg })
  };
}

export function buildTargets(profile: WellnessProfile): WellnessTargets {
  let stepTarget = profile.bmi < 18.5 ? 7000 : profile.bmi < 25 ? 10000 : profile.bmi < 30 ? 9000 : 7000;
  if (profile.age >= 61) stepTarget *= 0.8;
  else if (profile.age >= 41) stepTarget *= 0.9;
  stepTarget = clamp(Math.round(stepTarget / 100) * 100, 6000, 12000);

  const calories = clamp(Math.round(profile.bmr * 0.28), 350, 900);
  const distanceKm = Number((stepTarget * 0.00075).toFixed(1));

  return {
    steps: stepTarget,
    calories,
    distanceKm,
    activeMinutes: 60,
    sleepHoursMin: 7,
    sleepHoursMax: profile.age >= 65 ? 8 : 9,
    heartRateMin: 55,
    heartRateMax: 75,
    oxygenMin: 95,
    respiratoryMin: 12,
    respiratoryMax: 20
  };
}

function buildScores({
  summary,
  targets,
  activeMinutes,
  sevenDayHeartRateAvg,
  thirtyDayHeartRateAvg
}: {
  summary?: Partial<HealthSummary>;
  targets: WellnessTargets;
  activeMinutes: number;
  sevenDayHeartRateAvg?: number;
  thirtyDayHeartRateAvg?: number;
}): WellnessScores {
  const heart = scoreHeartRate(summary?.heartRateLatest || summary?.heartRateAvg || 0, thirtyDayHeartRateAvg);
  const sleep = scoreSleep(summary?.sleepHours || 0);
  const oxygen = scoreOxygen(summary?.oxygenSaturation || 0);
  const respiratory = scoreRespiratory(summary?.respiratoryRate || 0);
  const activity = scoreActivity(summary?.steps || 0, targets.steps);
  const recovery = clampScore(sleep * 0.45 + heart * 0.3 + respiratory * 0.15 + oxygen * 0.1);
  const health = clampScore(sleep * 0.35 + heart * 0.25 + activity * 0.2 + oxygen * 0.1 + respiratory * 0.1);

  return {
    activity,
    sleep,
    heart: adjustHeartTrend(heart, summary?.heartRateLatest || 0, sevenDayHeartRateAvg),
    oxygen,
    respiratory,
    recovery,
    health,
    rating: classifyScore(health)
  };
}

export function scoreActivity(steps: number, target: number) {
  if (!steps || !target) return 0;
  return clampScore((steps / target) * 100);
}

export function scoreSleep(hours: number) {
  if (!hours) return 0;
  if (hours >= 7 && hours <= 9) return 100;
  if (hours >= 6.5 && hours < 7) return 90;
  if (hours >= 6 && hours < 6.5) return 70;
  if (hours >= 5 && hours < 6) return 40;
  return 20;
}

export function scoreHeartRate(bpm: number, thirtyDayAverage?: number) {
  if (!bpm) return 0;
  let score = bpm >= 55 && bpm <= 75 ? 100 : bpm <= 85 ? 85 : bpm <= 95 ? 70 : bpm <= 100 ? 50 : 30;
  if (thirtyDayAverage && bpm > thirtyDayAverage * 1.15) score -= 10;
  return clampScore(score);
}

export function scoreOxygen(spO2: number) {
  if (!spO2) return 0;
  if (spO2 >= 98) return 100;
  if (spO2 >= 96) return 90;
  if (spO2 >= 95) return 80;
  if (spO2 >= 93) return 50;
  return 20;
}

export function scoreRespiratory(rate: number) {
  if (!rate) return 0;
  if (rate >= 12 && rate <= 18) return 100;
  if (rate <= 20) return 90;
  if (rate <= 22) return 75;
  if (rate <= 24) return 50;
  return 30;
}

function buildInsights({
  summary,
  targets,
  scores,
  sevenDayHeartRateAvg
}: {
  summary?: Partial<HealthSummary>;
  targets: WellnessTargets;
  scores: WellnessScores;
  sevenDayHeartRateAvg?: number;
}) {
  const insights: string[] = [];
  const hr = summary?.heartRateLatest || 0;

  if (scores.sleep < 70 && sevenDayHeartRateAvg && hr > sevenDayHeartRateAvg) {
    insights.push("Your body may not be fully recovered today.");
  }
  if ((summary?.steps || 0) >= targets.steps && scores.sleep >= 90) {
    insights.push("Great recovery and activity balance.");
  }
  if ((summary?.steps || 0) < targets.steps * 0.7) {
    insights.push("Consider a short walk to reach today's goal.");
  }
  if (summary?.oxygenSaturation && summary.oxygenSaturation < targets.oxygenMin) {
    insights.push("Oxygen level is lower than your recent average.");
  }
  if (sevenDayHeartRateAvg && hr > sevenDayHeartRateAvg * 1.1) {
    insights.push("Heart rate is slightly above your normal baseline.");
  }

  return insights.length ? insights : ["Your wellness metrics are within your recent routine."];
}

function calculateBmi(heightCm: number, weightKg: number) {
  const heightM = heightCm / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

function calculateBmr({
  age,
  gender,
  heightCm,
  weightKg
}: {
  age: number;
  gender: "male" | "female" | "other";
  heightCm: number;
  weightKg: number;
}) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const adjustment = gender === "female" ? -161 : gender === "male" ? 5 : -78;
  return Math.round(base + adjustment);
}

function classifyBmi(bmi: number): BmiStatus {
  if (bmi < 18.5) return "Underweight";
  if (bmi < 25) return "Normal";
  if (bmi < 30) return "Overweight";
  return "Obese";
}

function classifyScore(score: number): ScoreRating {
  if (score >= 90) return "Excellent";
  if (score >= 75) return "Good";
  if (score >= 60) return "Average";
  if (score >= 40) return "Needs Improvement";
  return "Poor";
}

function calculateAge(dateOfBirth?: string) {
  if (!dateOfBirth) return undefined;
  const birth = new Date(`${dateOfBirth}T12:00:00`);
  if (Number.isNaN(birth.getTime())) return undefined;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDelta = now.getMonth() - birth.getMonth();
  if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age > 0 ? age : undefined;
}

function normalizeGender(gender?: string): "male" | "female" | "other" {
  const value = gender?.trim().toLowerCase();
  if (value === "male" || value === "female") return value;
  return "other";
}

function parseNumber(value?: string) {
  if (!value) return undefined;
  const match = value.match(/\d+(\.\d+)?/);
  return match ? Number(match[0]) : undefined;
}

function adjustHeartTrend(score: number, today: number, average?: number) {
  if (!today || !average) return score;
  return today > average * 1.15 ? clampScore(score - 10) : score;
}

function clampScore(value: number) {
  return Math.round(clamp(value, 0, 100));
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}
