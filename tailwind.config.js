/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        trusti: {
          bg: "#070B1A",
          panel: "rgba(255,255,255,0.06)",
          stroke: "rgba(255,255,255,0.12)",
          text: "rgba(255,255,255,0.92)",
          muted: "rgba(255,255,255,0.62)",
          faint: "rgba(255,255,255,0.40)",
          accent: "#21E6C1",
          accent2: "#2A74FF",
          mint: "#7CFFA6",
          warn: "#FFCC66",
          bad: "#FF6B6B",
        },
      },
      boxShadow: {
        soft: "0 18px 40px rgba(0,0,0,0.45)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.10)",
      },
    },
  },
  plugins: [],
};
