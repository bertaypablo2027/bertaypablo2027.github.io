/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: '#FFFBF3',
        ink: '#33233F',
        sun: { DEFAULT: '#FFC53D', soft: '#FFEDB8' },
        tangerine: { DEFAULT: '#F26B1F', soft: '#FFDCC2' },
        lilac: { DEFAULT: '#BFA2EE', soft: '#EADFFC' },
      },
      fontFamily: {
        serif: ['"Fraunces"', 'serif'],
        sans: ['"DM Sans"', 'sans-serif'],
        pixel: ['"Press Start 2P"', 'monospace'],
      },
    },
  },
  plugins: [],
}
