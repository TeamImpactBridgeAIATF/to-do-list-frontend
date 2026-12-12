
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#D74105',
          ink: '#263238',
          sage: '#7EA68B',
          sand: '#F2C57C',
          peach: '#FFE4D3',
          paper: '#F7F4EF',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
