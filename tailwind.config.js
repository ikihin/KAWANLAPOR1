/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './App.tsx',
    './components/**/*.{ts,tsx}',
    './utils/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0b1020',
        foreground: '#e5e7eb',
        primary: {
          DEFAULT: '#22d3ee',
          foreground: '#0b1020',
        },
        muted: '#1b213b',
        card: '#11162a',
        border: '#1f2a44',
      },
    },
  },
  plugins: [],
};
