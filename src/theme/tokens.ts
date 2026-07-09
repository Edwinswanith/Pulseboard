// Hand-authored color ramps (Tailwind's published teal/cyan/slate scales — well-tested
// contrast/aesthetics, not brand-new values). Numbered 1 (lightest) -> 11 (darkest) to match
// Tamagui's token convention. `colors.primary` from the old design system (#0f766e) is teal7,
// kept identical so the brand color carries over.
export const teal = {
  1: "#f0fffd",
  2: "#d9fbf8",
  3: "#b7f6f1",
  4: "#74eee6",
  5: "#13d5c9",
  6: "#00afa5",
  7: "#07988f",
  8: "#087f78",
  9: "#0a6964",
  10: "#0b5551",
  11: "#063330"
} as const;

export const cyan = {
  1: "#ecfeff",
  2: "#cffafe",
  3: "#a5f3fc",
  4: "#67e8f9",
  5: "#22d3ee",
  6: "#06b6d4",
  7: "#0891b2",
  8: "#0e7490",
  9: "#155e75",
  10: "#164e63",
  11: "#083344"
} as const;

export const slate = {
  1: "#f8fafc",
  2: "#f1f5f9",
  3: "#e2e8f0",
  4: "#cbd5e1",
  5: "#94a3b8",
  6: "#64748b",
  7: "#475569",
  8: "#334155",
  9: "#1e293b",
  10: "#0f172a",
  11: "#020617"
} as const;

// Functional, non-brand colors — deliberately outside the teal/cyan palette.
export const status = {
  successLight: "#16a34a",
  successSoftLight: "#dcfce7",
  successDark: "#4ade80",
  successSoftDark: "rgba(74, 222, 128, 0.16)",
  warningLight: "#d97706",
  warningSoftLight: "#fef3c7",
  warningDark: "#fbbf24",
  warningSoftDark: "rgba(251, 191, 36, 0.16)",
  dangerLight: "#dc2626",
  dangerSoftLight: "#fee2e2",
  dangerDark: "#f87171",
  dangerSoftDark: "rgba(248, 113, 113, 0.16)"
} as const;

// 8-point spacing grid.
export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 16,
  4: 24,
  5: 32,
  6: 40,
  7: 48,
  8: 64,
  true: 16
} as const;

export const radius = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 24,
  6: 28,
  full: 999,
  true: 16
} as const;

// Font sizes: $1/$2 captions -> $9 hero heart-rate number.
export const fontSize = {
  1: 12,
  2: 13,
  3: 14,
  4: 16,
  true: 16,
  5: 18,
  6: 20,
  7: 24,
  8: 28,
  9: 40,
  10: 58
} as const;
