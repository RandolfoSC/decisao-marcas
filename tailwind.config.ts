import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0a0e14",        // fundo principal
        panel: "#10151f",      // painéis/cards
        line: "#1c2536",       // linhas vetoriais (blueprint)
        blueprint: "#38bdf8",  // azul técnico das linhas
        ember: "#ff5722",      // acento da marca (fogo)
        muted: "#8b93a7",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        panel: "0 8px 32px rgba(0,0,0,0.45)",
        glowEmber: "0 0 0 1px rgba(255,87,34,0.35), 0 0 28px rgba(255,87,34,0.12)",
      },
    },
  },
  plugins: [],
};
export default config;
