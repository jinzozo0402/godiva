import tailwindBaseFontSize from 'tailwindcss-base-font-size'

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    'templates/**/*.liquid',
    'layout/**/*.liquid',
    'sections/**/*.liquid',
    'snippets/**/*.liquid',
    'src/**/*.{js,ts,vue}'
  ],
  theme: {
    extend: {
      screens: {
        xxs: '320px',
        xs: '375px',
        sm: '640px',
        md: '768px',
        lg: '990px',
        xl: '1280px',
        '2xl': '1440px',
        '3xl': '1600px'
      }
    }
  },
  plugins: [
    tailwindBaseFontSize({
      baseFontSize: 16
    })
  ],
  corePlugins: {
    preflight: false
  },
  prefix: 'tw-'
}
