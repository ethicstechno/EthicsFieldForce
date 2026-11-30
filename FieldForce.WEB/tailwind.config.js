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
          light: "#E6F7F3",
          ring: "#027cbb",
        },
        secondary: {
          DEFAULT: "#1F1F1F",
          sub: "#5C5C5C",
          body: "#374151",
          hint: "#94a3b8",
          input: "#0f172a",
          ph: "#9CA3AF",
        },
        surface: {
          DEFAULT: "#ffffff",
          hover: "#f8fafc",
          page: "#E8F0EF",
        },
        line: {
          DEFAULT: "#e2e8f0",
          otp: "#D1D5DB",
        },
        badge1: { bg: "#EAF6FE", text: "#2EA8FA", border: "#D8EFFF" },
        badge2: { bg: "#EDF1FF", text: "#6366F1", border: "#DCE3FF" },
        badge3: { bg: "#F4F1FE", text: "#8B5CF6", border: "#EBE5FE" },
        badge4: { bg: "#E8FAF1", text: "#10B981", border: "#D1F7E2" },
        badge5: { bg: "#FEFBF1", text: "#F59E0B", border: "#FDF1D3" },
        badge6: { bg: "#FEF6F6", text: "#EF4444", border: "#FDE2E2" },
        badge7: { bg: "#E9FBF7", text: "#14B8A6", border: "#D3F7F0" },
        badge8: { bg: "#FFFBF5", text: "#F97316", border: "#FEEAD4" },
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
