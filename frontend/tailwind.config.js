
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],

  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },

        background: "#09090F",
        surface: "#111119",
        elevated: "#18181F",
        border: "#27272F",
        accent: "#22D3EE",
        muted: "#A1A1AA",
      },

      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },

      boxShadow: {
        glow: "0 0 40px rgba(139, 92, 246, 0.15)",
      },

      backgroundImage: {
        "hero-glow":
          "radial-gradient(ellipse at top, rgba(139,92,246,0.15), transparent 60%)",
      },
    },
  },

  plugins: [],
};
