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
    },
  },
  plugins: [],
};
