const palette = {
  light: {
    background: "#FFFFFF",
    card: "#F5F5F5",
    text: "#1A1A1A",
    textSecondary: "#6B7280",
    border: "#E5E7EB",
    primary: "#1B5E20",
    accent: "#FFB300",
    success: "#4CAF50",
    danger: "#EF4444",
    warning: "#F59E0B",
  },
  dark: {
    background: "#1A1A2E",
    card: "#16213E",
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    border: "#374151",
    primary: "#66BB6A",
    accent: "#FFB300",
    success: "#4CAF50",
    danger: "#EF4444",
    warning: "#F59E0B",
  },
} as const;

export type ThemeMode = "light" | "dark";

export function getColors(mode: ThemeMode) {
  return palette[mode];
}
