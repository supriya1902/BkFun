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
        ink: "#09090b",
        surface: "#111114",
        surface2: "#18181b",
        line: "#2a2a31"
      },
      boxShadow: {
        soft: "0 16px 40px rgba(0,0,0,0.22)"
      }
    }
  },
  plugins: []
};

export default config;
