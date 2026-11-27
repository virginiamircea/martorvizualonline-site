/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f3f6fb',
          100: '#e4ecf6',
          200: '#c7d7ec',
          300: '#9ab8dc',
          400: '#6692c8',
          500: '#4273b1',
          600: '#305a95',
          700: '#284879',
          800: '#243e63',
          900: '#0a1f3d',
          950: '#060f1f',
        },
        gold: {
          50: '#fbf8ec',
          100: '#f6efcf',
          200: '#eedda2',
          300: '#e5c76e',
          400: '#dcb444',
          500: '#c9a227',
          600: '#b08d40',
          700: '#8f6f38',
          800: '#765933',
          900: '#63492d',
          950: '#392714',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'Cambria', 'serif'],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
