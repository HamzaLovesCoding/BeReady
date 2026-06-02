export const colors = {
  bg:              "#09090b",  // zinc-950
  surface:         "#18181b",  // zinc-900
  surfaceElevated: "#27272a",  // zinc-800
  border:          "#27272a",
  text:            "#fafafa",  // zinc-50
  muted:           "#a1a1aa",  // zinc-400
  accent:          "#dc2626",  // red-600
  warning:         "#f59e0b",  // amber-500
  safe:            "#10b981",  // emerald-500
} as const;

export type AlertSeverityLevel = "Extreme" | "Severe" | "Moderate" | "Minor" | "Unknown";

export const alertColors: Record<AlertSeverityLevel, { bg: string; text: string; badge: string }> = {
  Extreme:  { bg: "bg-red-950",    text: "text-red-200",    badge: "bg-red-950 text-red-200" },
  Severe:   { bg: "bg-red-800",    text: "text-red-50",     badge: "bg-red-800 text-red-50" },
  Moderate: { bg: "bg-amber-700",  text: "text-amber-50",   badge: "bg-amber-700 text-amber-50" },
  Minor:    { bg: "bg-yellow-400", text: "text-yellow-950", badge: "bg-yellow-400 text-yellow-950" },
  Unknown:  { bg: "bg-zinc-800",   text: "text-zinc-300",   badge: "bg-zinc-800 text-zinc-300" },
};
