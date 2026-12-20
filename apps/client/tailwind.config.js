
// Colors come from CSS variables in globals.css (exact design colors).
// Change a color once in globals.css and it changes everywhere.
export default {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,jsx}",
    "./src/components/**/*.{js,jsx}",
    "./src/app/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--bg)",
        foreground: "var(--ink)",
        surface: "var(--surface)",
        surface2: "var(--surface2)",
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted)",
        },
        border: "var(--line)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "#ffffff",
        },
        "primary-dark": "var(--primary-dark)",
        coral: "var(--coral)",
        lime: "var(--lime)",
        blue: "var(--blue)",
        green: "var(--green)",
        amber: "var(--amber)",
        hero: "var(--hero)",
        hero2: "var(--hero2)",
        card: {
          DEFAULT: "var(--surface)",
          foreground: "var(--ink)",
        },
        input: "var(--line)",
        ring: "var(--primary)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "14px",
        sm: "10px",
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 18px 44px rgba(17,19,31,.10)",
        "card-sm": "0 6px 20px rgba(17,19,31,.07)",
      },
    },
  },
  plugins: [],
};
