export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#1B3A2D",
        accent: "#2ECC71",
        "accent-hover": "#27AE60",
        background: "#F7F8F6",
        surface: "#FFFFFF",
        border: "#E2E8E4",
        "text-primary": "#1B3A2D",
        "text-secondary": "#5C7369",
        "text-muted": "#9EB5A8",
        danger: "#E74C3C",
        warning: "#F39C12",
        "badge-out": "#FEE2E2",
        "badge-out-text": "#991B1B",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
