/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        honey: {
          50: '#fffdf5',
          100: '#fef9e7',
          200: '#fdf1c5',
          300: '#fbe294',
          400: '#f8cc59',
          500: '#f59e0b', // Primary golden amber
          600: '#d97706', // Rich deep honey
          700: '#b45309', // Warm bronze amber
          800: '#92400e', // Deep hive brown
          900: '#78350f', // Dark amber bark
          950: '#451a03', // Darkest honey earth
        },
        cream: {
          50: '#ffffff',
          100: '#fdfdfb',
          200: '#fbfaf4',
          300: '#f7f4ea',
          400: '#f0ebd8',
          500: '#e5dec2',
        },
        leaf: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'sans-serif'],
      },
      animation: {
        'bee-float': 'beeFloat 3s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s infinite',
      },
      keyframes: {
        beeFloat: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-6px) rotate(3deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        }
      }
    },
  },
  plugins: [],
}
