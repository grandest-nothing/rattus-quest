/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0e0d0b',
          900: '#181613',
          800: '#23201a',
        },
        parchment: {
          100: '#fbf8f0',
          200: '#f2ebd9',
          300: '#e4d8bc',
          400: '#cbbba0',
        },
        cheese: {
          300: '#f7d36d',
          400: '#f4c430',
          500: '#e5a93c',
          600: '#c68423',
        }
      },
      fontFamily: {
        blackletter: ['UnifrakturMaguntia', 'Cinzel Decorative', 'serif'],
        renaissance: ['EB Garamond', 'Cormorant Garamond', 'serif'],
      }
    },
  },
  plugins: [],
}
