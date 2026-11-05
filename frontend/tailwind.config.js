/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#0a0d14',
          card: '#111726',
          cardLight: '#182138',
          border: '#1e293b',
          borderGlow: '#00e5ff33',
          blue: '#0070f3',
          cyan: '#00f0ff',
          teal: '#00e5b3',
          purple: '#8b5cf6',
          danger: '#ff3366',
          warning: '#ffb300',
          success: '#00e676',
          muted: '#8091a7'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'cyber-cyan': '0 0 20px -5px rgba(0, 240, 255, 0.25)',
        'cyber-blue': '0 0 20px -5px rgba(0, 112, 243, 0.25)',
        'cyber-danger': '0 0 20px -5px rgba(255, 51, 102, 0.25)',
      }
    },
  },
  plugins: [],
}

