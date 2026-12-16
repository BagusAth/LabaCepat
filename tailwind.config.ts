import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          ink: "#0F172A",
          surface: "#FFFFFF",
          canvas: "#F8FAFC",
          subtle: "#F1F5F9",
        },
        status: {
          emerald: "#059669",
          amber: "#D97706",
          rose: "#E11D48",
        },
      },
      borderRadius: {
        card: "0.75rem",
        control: "0.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
