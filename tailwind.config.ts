import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: "#F6F1E3",
        surface: "#FFFDF8",
        green: { DEFAULT: "#0E3B2E", light: "#1C5B47" },
        gold: { DEFAULT: "#C79A2B", soft: "#E7CD8B" },
        ink: "#1E1C16",
        muted: "#7A7263",
        rust: "#7A3B2E",
        warn: "#A8451F",
        line: "#E9E1CD",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["'Work Sans'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
