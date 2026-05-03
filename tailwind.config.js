/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Cascadia Code', 'monospace']
      },
      boxShadow: {
        soft: '0 20px 60px rgba(15, 23, 42, 0.10)',
        glow: '0 0 0 1px rgba(255,255,255,.45), 0 20px 80px rgba(37,99,235,.14)'
      }
    }
  },
  plugins: []
};
