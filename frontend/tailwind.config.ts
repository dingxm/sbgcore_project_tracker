import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#dce7f4",
        biotech: {
          950: "#08111e",
          900: "#0d1b2a",
          800: "#11253a",
          700: "#15324f",
          500: "#3bc5ff",
          400: "#67d7ff",
          300: "#95e8ff"
        }
      },
      boxShadow: {
        glow: "0 20px 80px rgba(16, 211, 255, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
