import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#f4f8ed",
          100: "#e6f0d4",
          200: "#cde2ae",
          300: "#adcd7d",
          400: "#8db453",
          500: "#6f9835",
          600: "#4A7C2F",
          700: "#2D5016",
          800: "#253f14",
          900: "#1f3413",
          950: "#0f1d08",
        },
        earth: {
          50: "#fdf8f0",
          100: "#f9edda",
          200: "#f2d9b4",
          300: "#e9bf84",
          400: "#de9f52",
          500: "#d4842f",
          600: "#c66d24",
          700: "#a55520",
          800: "#854421",
          900: "#6c391f",
          950: "#3a1c0d",
        },
        bark: {
          50: "#faf8f5",
          100: "#f3ede3",
          200: "#e6d9c5",
          300: "#d4bfa0",
          400: "#bfa07a",
          500: "#af8860",
          600: "#9e7450",
          700: "#845e44",
          800: "#6c4e3a",
          900: "#584132",
          950: "#2f211a",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Outfit", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      backgroundImage: {
        "hero-pattern":
          "radial-gradient(ellipse at top, #2D5016 0%, #1a3010 60%, #0f1d08 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
