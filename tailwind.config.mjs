/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#6750A4',
          dark: '#D0BCFF',
          container: '#EADDFF',
          'container-dark': '#4F378B',
        },
        secondary: {
          DEFAULT: '#625B71',
          dark: '#CCC2DC',
          container: '#E8DEF8',
          'container-dark': '#4A4458',
        },
        tertiary: {
          DEFAULT: '#7D5260',
          dark: '#EFB8C8',
          container: '#FFD8E4',
          'container-dark': '#633B48',
        },
        surface: {
          DEFAULT: '#FEF7FF',
          dark: '#1D1B20',
          variant: '#E7E0EC',
          'variant-dark': '#49454F',
        },
        background: {
          DEFAULT: '#FEF7FF',
          dark: '#1D1B20',
        },
        error: {
          DEFAULT: '#B3261E',
          dark: '#F2B8B5',
          container: '#F9DEDC',
          'container-dark': '#8C1D18',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Poppins', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        '5xl': ['3rem', { lineHeight: '1.4' }],
        '7xl': ['4.5rem', { lineHeight: '1.4' }],
      },
      boxShadow: {
        'elevation-1': '0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 1px 3px 1px rgba(0, 0, 0, 0.15)',
        'elevation-2': '0 1px 2px 0 rgba(0, 0, 0, 0.3), 0 2px 6px 2px rgba(0, 0, 0, 0.15)',
        'elevation-3': '0 4px 8px 3px rgba(0, 0, 0, 0.15), 0 1px 3px 0 rgba(0, 0, 0, 0.3)',
        'elevation-4': '0 6px 10px 4px rgba(0, 0, 0, 0.15), 0 2px 3px 0 rgba(0, 0, 0, 0.3)',
      },
    },
  },
  plugins: [],
}
