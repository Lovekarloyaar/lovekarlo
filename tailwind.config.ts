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
        // Romantic Noir, Wine & Crimson Website Palette
        noir: "#000000",
        obsidian: "#0C0608",
        wine: "#2A0912",
        "wine-deep": "#16070B",
        "wine-soft": "#3D0E1B",
        ivory: "#F8F1ED",
        gold: "#B89352",
        "gold-bright": "#D4AF67",
        wax: "#7F1D1D",
        crimson: "#991B1B",
        // Stationery theme accents (for multi-theme downloads)
        parchment: "#F7F3EB",
        espresso: "#1C1917",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "Courier New", "monospace"],
      },
      boxShadow: {
        paper: "0 20px 44px -16px rgba(0,0,0,0.85), 0 4px 12px rgba(0,0,0,0.5)",
        card: "0 4px 16px rgba(0,0,0,0.45), 0 18px 40px -18px rgba(127,29,29,0.28)",
        seal: "0 6px 18px rgba(127,29,29,0.55), inset 0 1px 2px rgba(255,255,255,0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
