import { cyan, slate, status, teal } from "./tokens";

// Semantic theme objects. Components bind to these keys (background, accent, color, ...),
// never to raw ramp steps — this is the one place a ramp step becomes a meaningful role.
export const lightTheme = {
  background: "#f8fbfc",
  backgroundHover: "#edf8f7",
  backgroundPress: "#dff3f1",
  surface: "#ffffff",
  surfaceElevated: "#ffffff",
  borderColor: "rgba(0, 175, 165, 0.13)",
  color: "#111827",
  colorMuted: "#526078",
  accent: teal[6],
  accentHover: teal[5],
  accentPress: teal[8],
  onAccent: "#ffffff",
  accentSecondary: cyan[6],
  onAccentSecondary: "#ffffff",
  success: status.successLight,
  successSoft: status.successSoftLight,
  warning: status.warningLight,
  warningSoft: status.warningSoftLight,
  danger: status.dangerLight,
  dangerSoft: status.dangerSoftLight,
  shadowColor: "rgba(13, 60, 72, 0.14)"
} as const;

export const darkTheme = {
  background: "#0b1120",
  backgroundHover: "#111827",
  backgroundPress: "#1a2333",
  surface: "#151b2c",
  surfaceElevated: "#1c2438",
  borderColor: "rgba(255, 255, 255, 0.08)",
  color: slate[2],
  colorMuted: slate[5],
  accent: teal[4],
  accentHover: teal[3],
  accentPress: teal[5],
  onAccent: "#062521",
  accentSecondary: cyan[4],
  onAccentSecondary: "#052a30",
  success: status.successDark,
  successSoft: status.successSoftDark,
  warning: status.warningDark,
  warningSoft: status.warningSoftDark,
  danger: status.dangerDark,
  dangerSoft: status.dangerSoftDark,
  shadowColor: "rgba(0, 0, 0, 0.6)"
} as const;
