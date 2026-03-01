import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#E8F5E9",
          100: "#C8E6C9",
          200: "#A5D6A7",
          300: "#81C784",
          400: "#66BB6A",
          500: "#1B5E20",
          600: "#185519",
          700: "#144D14",
          800: "#0F3D0F",
          900: "#0A2E0A",
        },
        accent: {
          50: "#FFF8E1",
          100: "#FFECB3",
          200: "#FFE082",
          300: "#FFD54F",
          400: "#FFCA28",
          500: "#FFB300",
          600: "#FFA000",
          700: "#FF8F00",
          800: "#FF6F00",
          900: "#E65100",
        },
        success: "#4CAF50",
        danger: "#EF4444",
        warning: "#F59E0B",
        surface: {
          light: "#FFFFFF",
          dark: "#1A1A2E",
        },
        card: {
          light: "#F5F5F5",
          dark: "#16213E",
        },
        muted: {
          light: "#6B7280",
          dark: "#9CA3AF",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
