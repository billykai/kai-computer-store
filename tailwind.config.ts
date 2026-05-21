import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          ink: "#08111f",
          steel: "#16324f",
          sky: "#3bb0ff",
          mint: "#7ce3d5",
          paper: "#f5f9ff"
        }
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Segoe UI", "sans-serif"]
      },
      boxShadow: {
        card: "0 20px 45px -24px rgba(8, 17, 31, 0.35)"
      }
    }
  },
  plugins: []
};

export default config;
