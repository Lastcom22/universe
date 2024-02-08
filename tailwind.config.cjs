// eslint-disable-next-line @typescript-eslint/no-var-requires
const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  important: "#__next",
  theme: {
    extend: {
      colors: {
        primaryLight: process.env.NEXT_PUBLIC_PRIMARY_LIGHT ?? '',
        primary: process.env.NEXT_PUBLIC_PRIMARY ?? '',
        primaryDark: process.env.NEXT_PUBLIC_PRIMARY_DARK ?? '',
        primaryDarker: process.env.NEXT_PUBLIC_PRIMARY_DARKER ?? '',

        secondaryLight: process.env.NEXT_PUBLIC_SECONDARY_LIGHT ?? '',
        secondary: process.env.NEXT_PUBLIC_SECONDARY ?? '',
        secondaryDark: process.env.NEXT_PUBLIC_SECONDARY_DARK ?? '',
        secondaryDarker: process.env.NEXT_PUBLIC_SECONDARY_DARKER ?? '',

        tertiaryLight: process.env.NEXT_PUBLIC_TERTIARY_LIGHT ?? '',
        tertiary: process.env.NEXT_PUBLIC_TERTIARY ?? '',
        tertiaryDark: process.env.NEXT_PUBLIC_TERTIARY_DARK ?? '',
        tertiaryDarker: process.env.NEXT_PUBLIC_TERTIARY_DARKER ?? '',

        ColorHeaderMetabo: '#222222',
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
