/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF8C42', // Warm Orange
          light: '#FFAD7A',
          dark: '#E5702A',
        },
        background: '#FAF7F0', // Off-white
        text: {
          DEFAULT: '#4A4A4A', // Dark Brown
          light: '#7A7A7A',
        },
        theme: {
          clear: '#E3F2FD', // Light Blue
          sour: '#FEE2E2', // Light Red
          sourDark: '#D32F2F',
        }
      },
      fontFamily: {
        sans: ['"Rounded Mplus 1c"', 'sans-serif'], // Example rounded font
      },
    },
  },
  plugins: [],
};
