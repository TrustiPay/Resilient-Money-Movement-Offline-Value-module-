/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        trusti: {
          bg0: "#040814",
          bg1: "#060B1A",
          card: "#0B1224",
          card2: "#0A1021",
          stroke: "rgba(255,255,255,0.08)",
          stroke2: "rgba(255,255,255,0.12)",
          text: "rgba(255,255,255,0.92)",
          muted: "rgba(255,255,255,0.60)",
          faint: "rgba(255,255,255,0.40)",
          teal: "#306D82",
          mint: "#67BF91",
          cyan: "#00d3f3",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 24px 60px rgba(0,0,0,0.55)",
        soft: "0 10px 40px rgba(0,0,0,0.55)",
        inset: "inset 0 1px 0 rgba(255,255,255,0.06)",
      },
      backgroundImage: {
        "trusti-hero":
          "radial-gradient(900px circle at 20% -10%, rgba(103,191,145,0.18), transparent 45%), radial-gradient(900px circle at 100% 0%, rgba(48,109,130,0.22), transparent 45%), linear-gradient(180deg, #040814 0%, #060B1A 55%, #040814 100%)",
        "trusti-accent":
          "linear-gradient(90deg, #00D2FF 0%, #2AD2B4 40%, #2F80ED 100%)",
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
    },
  },
  plugins: [],
};
