/** @type {import('tailwindcss').Config} */
const config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
     colors: {
      primary: '#1CAFB5',
      secondary: '#ce3e13'
     }
    },
  },
  plugins: [],
};

module.exports = config;
