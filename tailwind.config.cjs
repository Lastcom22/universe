// eslint-disable-next-line @typescript-eslint/no-var-requires
const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#1CAFB5',
        secondary: '#ce3e13',
        background: '#f5f5f5'
      },
      fontFamily: {
        sans: ['Open Sans', 'sans-serif']
      }
      
    }
  },
  plugins: [
    require('@tailwindcss/typography'),
    require('@tailwindcss/line-clamp'),
    require('@tailwindcss/aspect-ratio'),
    plugin(function ({ addComponents, addBase, theme }) {
      addBase({
        h1: { fontSize: theme('fontSize.xl') },
        h3: { fontSize: theme('fontSize.lg') },
        p: { fontSize: theme('fontSize.sm')}
      });
      addComponents({
        '.btn': {
          fontWeight: '600'
        },
        '.label-text': {
          fontSize: '10px'
        }
      });
    })
  ]
};

module.exports = config;
