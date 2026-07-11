/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#030307",
          secondary: "#08080f",
          card: "rgba(13, 13, 22, 0.7)",
          hover: "rgba(23, 23, 38, 0.85)",
        },
        purple: {
          50: "#faf5ff",
          100: "#f3e8ff",
          200: "#e9d5ff",
          300: "#d8b4fe",
          400: "#c084fc",
          500: "#a855f7",
          600: "#9333ea",
          700: "#7e22ce",
          800: "#6b21a8",
          900: "#581c87",
          950: "#3b0764",
        },
        pink: {
          400: "#f472b6",
          500: "#ec4899",
          600: "#db2777",
        },
        neon: {
          cyan: "#00f0ff",
          violet: "#8b00ff",
          rose: "#ff0055",
          emerald: "#00ff88",
          gold: "#ffaa00",
          lavender: "#bf55ec",
        },
      },
      fontFamily: {
        display: ["'Orbitron'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'Share Tech Mono'", "monospace"],
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "glow-pulse": "glowPulse 2s ease-in-out infinite",
        "float": "float 3s ease-in-out infinite",
        "scanline": "scanline 8s linear infinite",
        "shimmer": "shimmer 2s linear infinite",
        "spin-slow": "spin 8s linear infinite",
        "border-glow": "borderGlow 2s ease-in-out infinite",
        "count-up": "countUp 1s ease-out",
      },
      keyframes: {
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0, 240, 255, 0.25), 0 0 20px rgba(0, 240, 255, 0.1)" },
          "50%": { boxShadow: "0 0 20px rgba(0, 240, 255, 0.5), 0 0 40px rgba(0, 240, 255, 0.25)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        borderGlow: {
          "0%, 100%": { borderColor: "rgba(0, 240, 255, 0.4)" },
          "50%": { borderColor: "rgba(139, 0, 255, 0.5)" },
        },
      },
      boxShadow: {
        "neon-cyan": "0 0 20px rgba(0, 240, 255, 0.4), 0 0 40px rgba(0, 240, 255, 0.15)",
        "neon-purple": "0 0 20px rgba(139, 0, 255, 0.4), 0 0 40px rgba(139, 0, 255, 0.15)",
        "neon-pink": "0 0 20px rgba(255, 0, 85, 0.4), 0 0 40px rgba(255, 0, 85, 0.15)",
        "neon-sm": "0 0 8px rgba(0, 240, 255, 0.6)",
        "card": "0 4px 24px rgba(0, 240, 255, 0.04)",
        "card-hover": "0 8px 32px rgba(0, 240, 255, 0.12)",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "cyan-violet": "linear-gradient(135deg, #00f0ff, #8b00ff)",
        "emerald-cyan": "linear-gradient(135deg, #00ff88, #00f0ff)",
        "rose-gold": "linear-gradient(135deg, #ff0055, #ffaa00)",
        "dark-card": "linear-gradient(135deg, rgba(13, 13, 22, 0.8), rgba(8, 8, 15, 0.6))",
      },
    },
  },
  plugins: [],
};
