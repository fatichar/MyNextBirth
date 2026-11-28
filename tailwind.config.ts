import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: {
          50: "#f4f3f7",
          100: "#e8e6ef",
          200: "#d1cde0",
          300: "#a9a2c4",
          400: "#7f74a3",
          500: "#645888",
          600: "#51456f",
          700: "#43385b",
          800: "#39304c",
          900: "#1a1528",
          950: "#0c0a14",
        },
        dawn: {
          50: "#fdf8f0",
          100: "#f9edd9",
          200: "#f2d8b0",
          300: "#e9bc7e",
          400: "#df9b4c",
          500: "#d6822e",
          600: "#c76924",
          700: "#a55020",
          800: "#854120",
          900: "#6c371d",
        },
        earth: {
          existing: {
            light: "#8b9bb4",
            DEFAULT: "#5a6a84",
            dark: "#2a3444",
          },
          vegan: {
            light: "#9bb8a8",
            DEFAULT: "#5a8a72",
            dark: "#2a4438",
          },
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-literata)", "Georgia", "serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      animation: {
        "fade-in": "fadeIn 1.2s ease-out forwards",
        "fade-up": "fadeUp 1s ease-out forwards",
        "pulse-soft": "pulseSoft 4s ease-in-out infinite",
        float: "float 8s ease-in-out infinite",
        shimmer: "shimmer 2.5s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.4" },
          "50%": { opacity: "0.8" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
