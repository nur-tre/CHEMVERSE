/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: 'rgb(var(--c-ivory) / <alpha-value>)',
        cream: 'rgb(var(--c-cream) / <alpha-value>)',
        pine: 'rgb(var(--c-pine) / <alpha-value>)',
        forest: 'rgb(var(--c-forest) / <alpha-value>)',
        emerald: 'rgb(var(--c-emerald) / <alpha-value>)',
        mint: 'rgb(var(--c-mint) / <alpha-value>)',
        gold: 'rgb(var(--c-gold) / <alpha-value>)',
        sand: 'rgb(var(--c-sand) / <alpha-value>)',
        surface: 'rgb(var(--c-surface) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'Georgia', 'serif'],
      },
      boxShadow: {
        soft: '0 2px 0 rgba(11,46,36,0.04), 0 18px 40px rgba(11,46,36,0.09)',
        lift: '0 3px 0 rgba(11,46,36,0.06), 0 26px 54px rgba(11,46,36,0.13)',
        gold: '0 4px 0 #8A6E12, 0 16px 30px rgba(11,46,36,0.16)',
      },
      borderRadius: { '3xl': '28px', '4xl': '36px' },
    },
  },
  plugins: [],
};
