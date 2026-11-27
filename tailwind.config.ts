import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#eef3f1",
        line: "#dde6e2",
        ink: { DEFAULT: "#10231c", soft: "#4a5d55", mute: "#7a8c84" },
        brand: { DEFAULT: "#006b54", dark: "#0b2f25", deep: "#08241c", mid: "#17956f", tint: "#e3f2ec", tint2: "#cfe8de" },
        warn: { DEFAULT: "#e0861f", tint: "#fdf0dc", ink: "#8a4f0a" },
        danger: { DEFAULT: "#d92d20", dark: "#b42318", tint: "#fdeceb" },
        info: { DEFAULT: "#2b6cb0", tint: "#e6eff8" },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"],
      },
      borderRadius: { card: "14px" },
      boxShadow: { card: "0 1px 2px rgba(16,35,28,.05), 0 0 0 1px rgba(16,35,28,.04)" },
    },
  },
  plugins: [],
};

export default config;
