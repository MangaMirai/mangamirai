import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Semantic design tokens — every value is CSS-variable backed so
        // toggling the `dark` class recolors the whole app at once.
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        "card-foreground": "rgb(var(--card-foreground) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        input: "rgb(var(--border) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        "muted-foreground": "rgb(var(--muted-foreground) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-foreground": "rgb(var(--accent-foreground) / <alpha-value>)",
        destructive: "rgb(var(--destructive) / <alpha-value>)",
        "destructive-foreground": "rgb(var(--destructive-foreground) / <alpha-value>)",
        gold: "rgb(var(--gold) / <alpha-value>)",
        "gold-foreground": "rgb(var(--gold-foreground) / <alpha-value>)",
        ring: "rgb(var(--ring) / <alpha-value>)",

        // Legacy aliases kept so existing utility classes stay dark-mode
        // correct; all now resolve through the same tokens above.
        ink: "rgb(var(--foreground) / <alpha-value>)",
        paper: "rgb(var(--background) / <alpha-value>)",
        "soft-gray": "rgb(var(--muted) / <alpha-value>)",
        "muted-red": "rgb(var(--accent) / <alpha-value>)",
        charcoal: "rgb(var(--muted-foreground) / <alpha-value>)",
        line: "rgb(var(--border) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        jp: ["var(--font-noto-serif-jp)", "serif"],
      },
      letterSpacing: {
        widest: "0.25em",
      },
      boxShadow: {
        sharp: "6px 6px 0 0 rgba(11,11,11,1)",
        "sharp-sm": "3px 3px 0 0 rgba(11,11,11,1)",
        "sharp-red": "6px 6px 0 0 rgba(179,38,30,1)",
        paper: "0 1px 2px rgba(11,11,11,0.06), 0 8px 24px rgba(11,11,11,0.05)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "ink-in": {
          "0%": { opacity: "0", transform: "scale(0.92)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.6s ease-out both",
        "ink-in": "ink-in 0.5s ease-out both",
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
