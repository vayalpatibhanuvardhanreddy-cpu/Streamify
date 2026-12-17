export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        stream: {
          bg: 'rgb(var(--stream-bg) / <alpha-value>)',
          surface: 'rgb(var(--stream-surface) / <alpha-value>)',
          card: 'rgb(var(--stream-card) / <alpha-value>)',
          border: 'rgb(var(--stream-border) / <alpha-value>)',
          accent: '#e50914',
          accentHover: '#f40612',
          gold: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
