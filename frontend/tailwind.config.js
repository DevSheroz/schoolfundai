/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      colors: {
        surface: {
          0: '#0f0f0f',
          1: '#171717',
          2: '#212121',
          3: '#2a2a2a',
          4: '#333333',
        },
        accent: '#7c6af7',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.2' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        blink: 'blink 1.2s ease-in-out infinite',
        'blink-delay-1': 'blink 1.2s ease-in-out 0.2s infinite',
        'blink-delay-2': 'blink 1.2s ease-in-out 0.4s infinite',
        'fade-up': 'fadeUp 0.2s ease-out',
      },
    },
  },
  plugins: [],
}
