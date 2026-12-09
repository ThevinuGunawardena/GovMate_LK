/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        civic: {
          navy: "#0F2A4A",
          blue: "#1D4ED8",
          teal: "#0F766E",
          gold: "#D97706",
          maroon: "#881337",
          surface: "#F8FAFC",
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans Sinhala"', '"Noto Sans Tamil"', "system-ui", "sans-serif"],
      },
      keyframes: {
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "scale(0.95)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        slideInRight: {
          "0%": { opacity: "0", transform: "translateX(16px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) translateX(0px)" },
          "50%": { transform: "translateY(-10px) translateX(6px)" },
        },
        gradientX: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        checkPop: {
          "0%": { transform: "scale(0.6)" },
          "55%": { transform: "scale(1.2)" },
          "100%": { transform: "scale(1)" },
        },
        scanLine: {
          "0%": { transform: "translateY(-100%)", opacity: "0.2" },
          "50%": { opacity: "0.85" },
          "100%": { transform: "translateY(400%)", opacity: "0.2" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(20, 184, 166, 0.35)" },
          "50%": { boxShadow: "0 0 0 10px rgba(20, 184, 166, 0)" },
        },
        auroraDrift: {
          "0%, 100%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(24px, -18px) scale(1.06)" },
          "66%": { transform: "translate(-18px, 14px) scale(0.96)" },
        },
        floatDelayed: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-7px)" },
        },
        progressSheen: {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(260%)" },
        },
        voiceWave: {
          "0%, 100%": { transform: "scaleY(0.35)" },
          "50%": { transform: "scaleY(1)" },
        },
        glowPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(16, 185, 129, 0.30)" },
          "50%": { boxShadow: "0 0 18px 4px rgba(20, 184, 166, 0.25)" },
        },
        messagePop: {
          "0%": { opacity: "0", transform: "translateY(10px) scale(0.97)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        borderFlow: {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        "fade-up": "fadeUp 0.48s cubic-bezier(0.16, 1, 0.3, 1) both",
        "fade-in": "fadeIn 0.35s ease-out both",
        "scale-in": "scaleIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) both",
        "slide-in-right": "slideInRight 0.38s cubic-bezier(0.16, 1, 0.3, 1) both",
        float: "float 5.5s ease-in-out infinite",
        "float-slow": "floatSlow 8s ease-in-out infinite",
        "float-delayed": "floatDelayed 6.5s ease-in-out 1.2s infinite",
        aurora: "auroraDrift 14s ease-in-out infinite",
        "gradient-x": "gradientX 8s ease infinite",
        shimmer: "shimmer 2.2s linear infinite",
        "progress-sheen": "progressSheen 2s ease-in-out infinite",
        "voice-wave": "voiceWave 0.75s ease-in-out infinite",
        "glow-pulse": "glowPulse 2.6s ease-in-out infinite",
        "message-pop": "messagePop 0.36s cubic-bezier(0.16, 1, 0.3, 1) both",
        "border-flow": "borderFlow 5s ease infinite",
        "check-pop": "checkPop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "scan-line": "scanLine 2.4s ease-in-out infinite",
        "pulse-glow": "pulseGlow 2.4s infinite",
      },
    },
  },
  plugins: [],
};
