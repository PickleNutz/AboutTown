/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'base': '#0a0a0f',
        'card': '#13131f',
        'card-hover': '#1a1a2e',
        'accent': '#7c3aed',
        'accent2': '#ec4899',
        'primary': '#f1f5f9',
        'muted': '#94a3b8',
        'green-live': '#10b981',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
