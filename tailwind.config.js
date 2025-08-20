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
      fontFamily: {
        primary: ['var(--font-family-primary)', 'sans-serif'],
        secondary: ['var(--font-family-secondary)', 'sans-serif']
      },
      fontSize: {
        display: 'var(--font-size-display)',
        t1: 'var(--font-size-t1)',
        t2: 'var(--font-size-t2)',
        t3: 'var(--font-size-t3)',
        t4: 'var(--font-size-t4)',
        t5: 'var(--font-size-t5)',
        t6: 'var(--font-size-t6)',
        body1: 'var(--font-size-body1)',
        body2: 'var(--font-size-body2)',
        lead: 'var(--font-size-lead)',
        lead2: 'var(--font-size-lead2)',
        quote1: 'var(--font-size-quote1)',
        quote2: 'var(--font-size-quote2)',
        quote3: 'var(--font-size-quote3)',
        stat: 'var(--font-size-stat)',
        nav1: 'var(--font-size-nav1)',
        nav2: 'var(--font-size-nav2)',
        nav3: 'var(--font-size-nav3)',
        nav4: 'var(--font-size-nav4)',
        nav5: 'var(--font-size-nav5)',
        title1: 'var(--font-size-title1)',
        title2: 'var(--font-size-title2)',
        title3: 'var(--font-size-title3)',
        subtitle1: 'var(--font-size-subtitle1)',
        subtitle2: 'var(--font-size-subtitle2)',
        subtitle3: 'var(--font-size-subtitle3)',
        link1: 'var(--font-size-link1)',
        link2: 'var(--font-size-link2)',
        link3: 'var(--font-size-link3)',
        overline: 'var(--font-size-overline)'
      },
      lineHeight: {
        display: 'var(--line-height-display)',
        t1: 'var(--line-height-t1)',
        t2: 'var(--line-height-t2)',
        t3: 'var(--line-height-t3)',
        t4: 'var(--line-height-t4)',
        t5: 'var(--line-height-t5)',
        t6: 'var(--line-height-t6)',
        body1: 'var(--line-height-body1)',
        body2: 'var(--line-height-body2)',
        lead: 'var(--line-height-lead)',
        lead2: 'var(--line-height-lead2)',
        quote1: 'var(--line-height-quote1)',
        quote2: 'var(--line-height-quote2)',
        quote3: 'var(--line-height-quote3)',
        stat: 'var(--line-height-stat)',
        nav1: 'var(--line-height-nav1)',
        nav2: 'var(--line-height-nav2)',
        nav3: 'var(--line-height-nav3)',
        nav4: 'var(--line-height-nav4)',
        nav5: 'var(--line-height-nav5)',
        title1: 'var(--line-height-title1)',
        title2: 'var(--line-height-title2)',
        title3: 'var(--line-height-title3)',
        subtitle1: 'var(--line-height-subtitle1)',
        subtitle2: 'var(--line-height-subtitle2)',
        subtitle3: 'var(--line-height-subtitle3)',
        link1: 'var(--line-height-link1)',
        link2: 'var(--line-height-link2)',
        link3: 'var(--line-height-link3)',
        overline: 'var(--line-height-overline)'
      },
      letterSpacing: {
        small: 'var(--letter-spacing-small)',
        large: 'var(--letter-spacing-large)'
      },
      screens: {
        xxs: '320px',
        xs: '375px',
        sm: '640px',
        md: '768px',
        lg: '990px',
        xl: '1280px',
        '2xl': '1440px',
        '3xl': '1680px'
      },
      colors: {
        /* Primary */
        'primary-velvet-black': 'rgb(var(--color-primary-velvet-black))',
        'primary-velvet-black-tint': 'rgb(var(--color-primary-velvet-black-tint))',
        'primary-white': 'rgb(var(--color-primary-white))',
        'primary-historical-pink': 'rgb(var(--color-primary-historical-pink))',
        'primary-warm-gold': 'rgb(var(--color-primary-warm-gold))',
        'primary-chocolate-brown': 'rgb(var(--color-primary-chocolate-brown))',

        /* Secondary */
        'secondary-historical-pink-tint': 'rgb(var(--color-secondary-historical-pink-tint))',
        'secondary-warm-gold-tint-1': 'rgb(var(--color-secondary-warm-gold-tint-1))',
        'secondary-warm-gold-tint-2': 'rgb(var(--color-secondary-warm-gold-tint-2))',
        'secondary-warm-gold-tint-3': 'rgb(var(--color-secondary-warm-gold-tint-3))',
        'secondary-warm-gold-tint-4': 'rgb(var(--color-secondary-warm-gold-tint-4))',
        'secondary-warm-gold-shade': 'rgb(var(--color-secondary-warm-gold-shade))',
        'secondary-warm-gold-transparent': 'rgb(var(--color-secondary-warm-gold-transparent))',
        'secondary-purple': 'rgb(var(--color-secondary-purple))',

        /* Neutral */
        'neutral-1': 'rgb(var(--color-neutral-1))',
        'neutral-2': 'rgb(var(--color-neutral-2))',
        'neutral-3': 'rgb(var(--color-neutral-3))',
        'neutral-4': 'rgb(var(--color-neutral-4))',
        'neutral-5': 'rgb(var(--color-neutral-5))',
        'neutral-6': 'rgb(var(--color-neutral-6))',
        'neutral-7': 'rgb(var(--color-neutral-7))',
        'neutral-8': 'rgb(var(--color-neutral-8))',
        'neutral-9': 'rgb(var(--color-neutral-9))',
        'neutral-10': 'rgb(var(--color-neutral-10))',
        'neutral-11': 'rgb(var(--color-neutral-11))',
        'neutral-12': 'rgb(var(--color-neutral-12))',

        /* Semantic */
        'semantic-error': 'rgb(var(--color-semantic-error))',
        'semantic-warning': 'rgb(var(--color-semantic-warning))',
        'semantic-success': 'rgb(var(--color-semantic-success))',
        'semantic-information': 'rgb(var(--color-semantic-information))',
        'semantic-autofill': 'rgb(var(--color-semantic-autofill))'
      },
      spacing: {
        /* Spacing Scale */
        'space-xl': 'var(--space-responsive-xl)',
        'space-lg': 'var(--space-responsive-lg)',
        'space-md': 'var(--space-responsive-md)',
        'space-sm': 'var(--space-responsive-sm)',
        'space-xs': 'var(--space-responsive-xs)',
        'space-2xs': 'var(--space-responsive-2xs)',
        'space-3xs': 'var(--space-responsive-3xs)',
        'space-4xs': 'var(--space-responsive-4xs)',
        'space-5xs': 'var(--space-responsive-5xs)',
        'space-6xs': 'var(--space-responsive-6xs)',

        /* Block Spacing */
        'block-general-top': 'var(--space-block-general-top-mobile)',
        'block-general-bottom': 'var(--space-block-general-bottom-mobile)',
        'block-alternate-top': 'var(--space-block-alternate-top-mobile)',
        'block-alternate-bottom': 'var(--space-block-alternate-bottom-mobile)',

        /* Spacing Exceptions */
        'exception-title': 'var(--space-exception-title-8)',
        'exception-title-subtitle': 'var(--space-exception-title-subtitle)',
        'exception-title-link': 'var(--space-exception-title-link)'
      },
      aspectRatio: {
        'landscape-wide': 'var(--ratio-landscape-wide)',
        video: 'var(--ratio-video)',
        photo: 'var(--ratio-photo)',
        classic: 'var(--ratio-classic)',
        square: 'var(--ratio-square)',
        portrait: 'var(--ratio-portrait)'
      },
      backgroundImage: {
        'secondary-product-gradient': 'radial-gradient(50% 50% at 50% 50%, #faf4eb 75.48%, #f7f0e6 100%)',
        'fullwidth-gradient': 'linear-gradient(90deg, rgba(31, 30, 28, 0.85) 25%, rgba(31, 30, 28, 0.00) 100%)',
        'cream-fade-gradient': 'linear-gradient(180deg, rgba(250, 244, 235, 0.00) 0%, #FAF4EB 100%)'
      }
    }
  },
  plugins: [
    tailwindBaseFontSize({
      baseFontSize: 16
    }),
    function ({ addComponents }) {
      addComponents({
        '.container': {
          width: '100%',
          maxWidth: '100%',
          paddingLeft: '1.25rem',
          paddingRight: '1.25rem',

          '@screen xl': {
            paddingLeft: '4rem',
            paddingRight: '4rem'
          },

          '@screen 3xl': {
            maxWidth: '1680px'
          }
        }
      })
    }
  ],
  corePlugins: {
    preflight: true,
    container: false
  },
  prefix: 'tw-'
}
