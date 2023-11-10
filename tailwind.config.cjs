// eslint-disable-next-line @typescript-eslint/no-var-requires
const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  important: "#__next",
  theme: {
    extend: {
      colors: {
        primaryLight: '#1ed1d8',
        primary: '#1CAFB5',
        primaryDark: '#14777b',
        primaryDarker: '#0f585b',
        ColorHeaderMetabo: '#222222',
        secondaryLight: '#ff4c17',
        secondary: '#ce3e13',
        secondaryDark: '#aa3411',
        secondaryDarker: '#76250d',
        headerAnalytics: '#252e3d',
        body: '#f5f5f5'
      },
      fontFamily: {
        sans: ['Open Sans', 'sans-serif']
      },
      margin: {
        '22': '6.5rem', 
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
        p: { fontSize: theme('fontSize.sm') }
      });
      addComponents({
        '.header-height': {
          minHeight: '60px'
        },
        '.form-height': {
          minHeight: '35px'
        },
        '.btn-bo':  {
          backgroundColor: 'white', 
          border: '1px solid #3b82f6',
          fontColor: '#3b82f6'
        },
        '.btn': {
          fontWeight: '600'
        },
        '.label-text-xs': {
          fontSize: '10px'
        },
        'h1': {
          fontSize: '1.7rem',
          lineHeight: '1.75rem'
        },
        'h2': {
          fontSize: '1.5rem',
        },
        'h3': {
          fontSize: '1.3rem',
        },
        'h4': {
          fontSize: '1.12rem',
        },
        'h5': {
          fontSize: '0.87rem',
        },
        '.ideation-top': {
          top: '92px',
        },
      });
    })
  ]
};

module.exports = config;
