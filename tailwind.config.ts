import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-nunito)", "Nunito", "sans-serif"],
      },
      colors: {
        // FocusPet brand palette
        teal: {
          50:  "#E1F5EE",
          100: "#C5EDDF",
          200: "#9FE1CB",
          300: "#5DCAA5",
          400: "#1D9E75",
          500: "#0F6E56",
          600: "#054030",
          700: "#072818",
          DEFAULT: "#1D9E75",
        },
        coin: "#F0B429",
        prem: {
          light: "#F0E8FF",
          DEFAULT: "#5B21B6",
          dark: "#3B0764",
        },
      },
      keyframes: {
        bounce: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%":       { transform: "translateY(-8px)" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(.95)" },
          to:   { opacity: "1", transform: "scale(1)" },
        },
        "slide-up": {
          from: { transform: "translateY(100%)" },
          to:   { transform: "translateY(0)" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%":       { opacity: ".5" },
        },
      },
      animation: {
        "pet-bounce": "bounce 2.4s ease-in-out infinite",
        "fade-in":    "fade-in .25s ease-out both",
        "scale-in":   "scale-in .2s ease-out both",
        "slide-up":   "slide-up .3s ease-out both",
        pulse:        "pulse 1.5s ease-in-out infinite",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
