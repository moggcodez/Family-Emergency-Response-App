/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      animation: {
        'spin-slow': 'spin 12s linear infinite',
      },
      colors: {
        slate: {
          750: '#222f43',
          850: '#131e31',
          950: '#070a13'
        }
      }
    },
  },
  plugins: [],
}
