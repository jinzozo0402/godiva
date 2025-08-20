import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Autoplay, Navigation } from 'swiper/modules'
import { PromobarPropsSchema } from './promobar.schema'
import { PROMOBAR_SELECTORS } from './promobar.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import './promobar.css'

/**
 * Promobar component - promotional banner with carousel functionality
 *
 * Features:
 * - Autoplay carousel when multiple items
 * - Navigation buttons (prev/next)
 * - Conditional display based on item count
 * - Customizable autoplay speed
 */
export const Promobar = buildComponent({
  name: 'section-promobar',
  propsSchema: PromobarPropsSchema,

  onConnected(element) {
    if (!element.props) {
      return
    }

    const { enabled, autoplaySpeed } = element.props

    if (!enabled) {
      return
    }

    const swiperElement = element.querySelector<HTMLElement>(PROMOBAR_SELECTORS.swiper)
    const prevButton = element.querySelector<HTMLElement>(PROMOBAR_SELECTORS.prevButton)
    const nextButton = element.querySelector<HTMLElement>(PROMOBAR_SELECTORS.nextButton)

    if (swiperElement && prevButton && nextButton) {
      const swiper = new Swiper(swiperElement, {
        modules: [Autoplay, Navigation, A11y],
        loop: true,
        a11y: {
          enabled: true
        },
        autoplay: {
          delay: autoplaySpeed,
          disableOnInteraction: false
        },
        navigation: {
          nextEl: nextButton,
          prevEl: prevButton
        }
      })

      // Type assertion for custom property
      ;(element as PromobarElement)._promobarCleanup = [() => swiper.destroy(true, true)]
    }
  },

  onDisconnected(element) {
    const cleanup = (element as PromobarElement)._promobarCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      ;(element as PromobarElement)._promobarCleanup = undefined
    }
  }
})

// Custom element interface
interface PromobarElement extends HTMLElement {
  _promobarCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'section-promobar': typeof Promobar
  }
}
