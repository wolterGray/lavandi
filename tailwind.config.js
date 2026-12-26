/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#0C0C0E",
        ivory: "#141417",
        void: "#0C0C0E",
        surface: "#141417",
        "purple-header": "#0C0C0E",
        card: "#141417",
        border: "rgba(255, 255, 255, 0.035)",
        graphite: "#141417",
        panel: "#141417",
        milk: "#F3F1ED",
        stone: "#9E9A94",
        muted: "#9E9A94",
        accent: "#C5A059",
        gold: "#C5A059",
        "gold-hover": "#9A7B40",
        "gold-dark": "#9A7B40",
        ink: "#F3F1ED",
        "ink-muted": "#9E9A94",
        "ink-faint": "#9E9A94",
        canvas: "#0C0C0E",
        spa: {
          gold: "#C5A059",
          "gold-dark": "#9A7B40",
          brown: "#141417",
          taupe: "#9E9A94",
          muted: "#9E9A94",
          footer: "#0C0C0E",
        },
        mainColor: "#F3F1ED",
        primaryColor: "#C5A059",
        secondaryColor: "#141417",
        headerBg: "#0C0C0E",
        mainBg: "#0C0C0E",
      },
      fontFamily: {
        sans: ["Onest", "system-ui", "sans-serif"],
        display: ["Cormorant Garamond", "Georgia", "serif"],
        cormorant: ["Cormorant Garamond", "serif"],
        outfit: ["Outfit", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["3.5rem", { lineHeight: "1.08", letterSpacing: "-0.01em" }],
        "display-lg": ["2.75rem", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
        "display-md": ["2.125rem", { lineHeight: "1.18" }],
        "display-sm": ["1.625rem", { lineHeight: "1.22" }],
        label: ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.2em" }],
      },
      spacing: {
        section: "6.5rem",
        "section-sm": "4.5rem",
      },
      maxWidth: {
        content: "90rem",
        prose: "40rem",
      },
      borderRadius: {
        card: "4px",
        pill: "9999px",
      },
      boxShadow: {
        spa: "0 2px 14px rgba(0, 0, 0, 0.38)",
        "spa-hover": "0 4px 18px rgba(0, 0, 0, 0.45), 0 0 28px rgba(197, 160, 89, 0.08)",
        header: "0 1px 10px rgba(0, 0, 0, 0.28)",
      },
      transitionTimingFunction: {
        luxury: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      animation: {
        "fade-in": "fadeIn 0.7s ease-out forwards",
        "fade-up": "fadeUp 0.7s cubic-bezier(0.22, 1, 0.36, 1) forwards",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
