// eslint-disable-next-line @typescript-eslint/no-var-requires
const plugin = require('tailwindcss/plugin');

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  important: "#__next",
  theme: {
    extend: {
      colors: {
        primary: process.env.NEXT_PUBLIC_PRIMARY ?? '',
        primaryDark: process.env.NEXT_PUBLIC_PRIMARY_DARK ?? '',
        secondary: process.env.NEXT_PUBLIC_SECONDARY ?? '',
        secondaryDark: process.env.NEXT_PUBLIC_SECONDARY_DARK ?? '',
        tertiary: process.env.NEXT_PUBLIC_TERTIARY ?? '',
        headerAnalytics: '#252e3d',
        body: process.env.NEXT_PUBLIC_BODY ?? '#f5f5f5',
        headerLine: process.env.NEXT_PUBLIC_LINE_HEADER_COLOR ?? '',
        cicleLife: process.env.NEXT_PUBLIC_CICLE_LIFE_COLOR ?? '',
        header: process.env.NEXT_PUBLIC_HEADER_COLOR ?? '#ffffff'
      },
      fontFamily: {
        sans: ['Open Sans', 'sans-serif']
      },
      margin: {
        '22': '6.5rem', 
      },

    }
  },
  plugins: [
    require('@tailwindcss/typography'),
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
        '.quill-content ol': {
          marginLeft: '2rem',
          listStyleType: 'decimal',
        },
        '.quill-content ul': {
          marginLeft: '2rem',
          listStyleType: 'disc',
        },
        '.quill-content ul[data-checked="true"]': {
          marginLeft: '1.25rem',
        },
        '.quill-content ul[data-checked="false"]': {
          marginLeft: '1.25rem',
        },
        '.quill-content ul[data-checked="true"] li::before': {
          content: '"✓"',
          color: 'green',
          marginRight: '0.5rem',
        },
        '.quill-content ul[data-checked="false"] li::before': {
          content: '"✗"',
          color: 'red',
          marginRight: '0.5rem',
        },
      });
    })
  ]
};

module.exports = config;
