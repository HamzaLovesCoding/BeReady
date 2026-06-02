import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        "display-2xl": ["5rem", { lineHeight: "1", letterSpacing: "-0.04em", fontWeight: "800" }],
        "display-xl": ["4rem", { lineHeight: "1", letterSpacing: "-0.03em", fontWeight: "800" }],
      },
      animation: {
        "sos-pulse": "sos-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        "sos-pulse": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(220, 38, 38, 0.7)" },
          "50%": { boxShadow: "0 0 0 14px rgba(220, 38, 38, 0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
