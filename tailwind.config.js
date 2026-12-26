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
          850: '#23201a',
          800: '#3c3c3c', // Reference uColor3: Santioni ink hatching
        },
        parchment: {
          50: '#fbf8f0',
          100: '#f3f1e9', // Reference uColor1: Santioni paper background
          200: '#f2ebd9',
          300: '#e4d8bc',
          400: '#cbbba0',
        },
        ochre: {
          400: '#c2aa7c',
          500: '#b0976a', // Reference uColor2: Santioni traveler's robe
          600: '#947e52',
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
