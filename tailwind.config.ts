import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        papier: "#ffffff",
        karta: "#f8fbff",
        atrament: "#0f172a",
        linia: "#dbe7f5",
        las: "#2563eb",
        lasciemny: "#1d4ed8",
        jasny: "#60a5fa",
        burak: "#dc2626",
        mosiadz: "#64748b",
        // legacy aliases
      },
      fontFamily: {
        serif: ["Source Serif 4", "Georgia", "serif"],
        sans: ["DM Sans", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        kartka: "0 12px 40px rgba(37, 99, 235, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
