import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        /**
         * Brand scale — deep emerald tuned for strong contrast on white and
         * tinted surfaces. brand-600 is darkened so white labels stay legible.
         */
        brand: {
          50: "#e9fbf4",
          100: "#c9f4e1",
          200: "#95e7c6",
          300: "#57d5a5",
          400: "#22bd87",
          500: "#0d9f6e",
          600: "#07835b",
          700: "#06694a",
          800: "#07543d",
          900: "#073f30",
          950: "#03251c",
        },
      },
      backgroundImage: {
        "brand-sheen": "linear-gradient(135deg, #22bd87 0%, #0d9f6e 55%, #06694a 100%)",
        "brand-soft": "linear-gradient(135deg, #e9fbf4 0%, #ffffff 60%, #e9fbf4 100%)",
        "hero-band":
          "radial-gradient(circle at 12% 10%, rgba(34, 189, 135, 0.35) 0%, transparent 42%), linear-gradient(135deg, #03251c 0%, #073f30 48%, #07543d 100%)",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(6, 41, 32, 0.06), 0 10px 28px -16px rgba(6, 41, 32, 0.3)",
        lift: "0 2px 4px rgba(6, 41, 32, 0.08), 0 18px 40px -18px rgba(6, 41, 32, 0.42)",
      },
      keyframes: {
        "fade-in-up": {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.25s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
