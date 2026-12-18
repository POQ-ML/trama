import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["selector", '[data-theme="dark"]'],
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        /* Surfaces: a quiet luminance ladder instead of hard contrast.
           Each token resolves from CSS variables so the theme can change
           without rebuilding the utility classes. */
        canvas: "rgb(var(--canvas-rgb) / <alpha-value>)",
        bg: "rgb(var(--bg-rgb) / <alpha-value>)",
        surface: "rgb(var(--surface-rgb) / <alpha-value>)",
        subtle: "rgb(var(--subtle-rgb) / <alpha-value>)",
        "subtle-2": "rgb(var(--subtle-2-rgb) / <alpha-value>)",
        line: "rgb(var(--line-rgb) / <alpha-value>)",
        "line-strong": "rgb(var(--line-strong-rgb) / <alpha-value>)",

        /* Text and primary action. `on-ink` is the readable foreground for
           anything painted with `bg-ink` (white in light, near-black in dark). */
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        "ink-2": "rgb(var(--ink-2-rgb) / <alpha-value>)",
        "on-ink": "rgb(var(--on-ink-rgb) / <alpha-value>)",
        "fg-2": "rgb(var(--fg-2-rgb) / <alpha-value>)",
        "fg-3": "rgb(var(--fg-3-rgb) / <alpha-value>)",
        "fg-4": "rgb(var(--fg-4-rgb) / <alpha-value>)",

        /* Overlays and semantic signals. */
        overlay: "rgb(var(--overlay-rgb) / <alpha-value>)",
        danger: "rgb(var(--danger-rgb) / <alpha-value>)",
        success: "rgb(var(--success-rgb) / <alpha-value>)",
        warning: "rgb(var(--warning-rgb) / <alpha-value>)",
        "warning-bg": "rgb(var(--warning-bg-rgb) / <alpha-value>)",
        "warning-border": "rgb(var(--warning-border-rgb) / <alpha-value>)",
        "warning-text": "rgb(var(--warning-text-rgb) / <alpha-value>)",

        /* Legacy aliases kept for older primitives. */
        muted: "rgb(var(--fg-3-rgb) / <alpha-value>)",
        border: "rgb(var(--line-rgb) / <alpha-value>)",
        "surface-muted": "rgb(var(--subtle-rgb) / <alpha-value>)",

        /* shadcn aliases */
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "JetBrains Mono", "Menlo", "monospace"],
      },
      ringOffsetColor: {
        DEFAULT: "rgb(var(--surface-rgb) / <alpha-value>)",
      },
      boxShadow: {
        /* Soft, layered elevation. Flat cards use `soft`; floating layers use `float`. */
        soft: "var(--shadow-soft)",
        pill: "var(--shadow-pill)",
        panel: "var(--shadow-panel)",
        float: "var(--shadow-float)",
      },
      borderRadius: {
        sm: "6px",
        md: "8px",
        lg: "10px",
        xl: "14px",
        "2xl": "18px",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
      },
      animation: {
        "fade-in": "fade-in 150ms ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
