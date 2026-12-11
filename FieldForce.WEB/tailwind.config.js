/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#003988",
          hover: "#05537a",
          light: "rgb(var(--color-primary-light) / <alpha-value>)",
          ring: "#027cbb",
        },
        secondary: {
          DEFAULT: "rgb(var(--color-secondary) / <alpha-value>)",
          sub: "rgb(var(--color-secondary-sub) / <alpha-value>)",
          body: "rgb(var(--color-secondary-body) / <alpha-value>)",
          hint: "rgb(var(--color-secondary-hint) / <alpha-value>)",
          input: "rgb(var(--color-secondary-input) / <alpha-value>)",
          ph: "rgb(var(--color-secondary-ph) / <alpha-value>)",
        },
        surface: {
          DEFAULT: "rgb(var(--color-surface) / <alpha-value>)",
          hover: "rgb(var(--color-surface-hover) / <alpha-value>)",
          page: "rgb(var(--color-surface-page) / <alpha-value>)",
        },
        line: {
          DEFAULT: "rgb(var(--color-line) / <alpha-value>)",
          otp: "rgb(var(--color-line-otp) / <alpha-value>)",
        },
        badge1: { bg: "rgb(var(--badge1-bg))", text: "rgb(var(--badge1-text) / <alpha-value>)", border: "rgb(var(--badge1-border))" },
        badge2: { bg: "rgb(var(--badge2-bg))", text: "rgb(var(--badge2-text) / <alpha-value>)", border: "rgb(var(--badge2-border))" },
        badge3: { bg: "rgb(var(--badge3-bg))", text: "rgb(var(--badge3-text) / <alpha-value>)", border: "rgb(var(--badge3-border))" },
        badge4: { bg: "rgb(var(--badge4-bg))", text: "rgb(var(--badge4-text) / <alpha-value>)", border: "rgb(var(--badge4-border))" },
        badge5: { bg: "rgb(var(--badge5-bg))", text: "rgb(var(--badge5-text) / <alpha-value>)", border: "rgb(var(--badge5-border))" },
        badge6: { bg: "rgb(var(--badge6-bg))", text: "rgb(var(--badge6-text) / <alpha-value>)", border: "rgb(var(--badge6-border))" },
        badge7: { bg: "rgb(var(--badge7-bg))", text: "rgb(var(--badge7-text) / <alpha-value>)", border: "rgb(var(--badge7-border))" },
        badge8: { bg: "rgb(var(--badge8-bg))", text: "rgb(var(--badge8-text) / <alpha-value>)", border: "rgb(var(--badge8-border))" },
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
      borderRadius: {
        pill: "9999px",
        card: "24px",
        inner: "16px",
        otp: "8px",
      },
      boxShadow: {
        card: "0 32px 80px rgba(0,0,0,0.14), 0 4px 20px rgba(0,0,0,0.06)",
        focus: "0 0 0 3px rgba(0,57,136,0.18)",
      },
      backgroundImage: {
        page: "linear-gradient(166.24deg, #E8F0EF 0.28%, #DFDFED 99.72%)",
        page2: "radial-gradient(circle,rgba(255, 255, 255, 1) 0%, rgba(219, 234, 255, 1) 100%)",
      },
    },
  },
  plugins: [],
};
