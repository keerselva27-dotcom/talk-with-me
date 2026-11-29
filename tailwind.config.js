/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: { 50: '#FCFAF5', 100: '#F7F3EA', 200: '#EDE7D9' },
        lavender: { 100: '#E7F0FB', 200: '#CFE2F7', 400: '#7FA8D6', 600: '#3E6FA3' },
        sky: { 100: '#E4EEF8', 400: '#7FA8D6', 600: '#3E6FA3' },
        ink: { 900: '#26233A', 700: '#4A4660', 500: '#6B6783' }
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
};
