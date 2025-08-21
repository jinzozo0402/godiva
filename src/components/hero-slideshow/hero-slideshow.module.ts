import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Autoplay, Navigation, Pagination } from 'swiper/modules'
import { HeroSlideshowPropsSchema } from './hero-slideshow.schema'
import { HERO_SLIDESHOW_SELECTORS } from './hero-slideshow.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './hero-slideshow.css'

export const HeroSlideshow = buildComponent({
  name: 'hero-slideshow',
  propsSchema: HeroSlideshowPropsSchema,
  onConnected(element) {
    if (!element.props) {
      return
    }

    const { autoplay, autoplaySpeed } = element.props

    const swiperElement = element.querySelector<HTMLElement>(HERO_SLIDESHOW_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(HERO_SLIDESHOW_SELECTORS.pagination)
    const prevElement = element.querySelector<HTMLElement>(HERO_SLIDESHOW_SELECTORS.prev)
    const nextElement = element.querySelector<HTMLElement>(HERO_SLIDESHOW_SELECTORS.next)

    if (!swiperElement) {
      return
    }

    const options = {
      modules: [Pagination, Navigation, Autoplay, A11y],
      slidesPerView: 1,
      loop: true,
      keyboard: {
        enabled: true,
        onlyInViewport: true,
        pageUpDown: false
      },
      a11y: {
        enabled: true
      },
      navigation: {
        prevEl: prevElement,
        nextEl: nextElement
      },
      pagination: {
        el: paginationElement,
        clickable: true
      },
      ...(autoplay && {
        autoplay: {
          delay: autoplaySpeed,
          disableOnInteraction: false
        }
      })
    }

    const swiper = new Swiper(swiperElement, options)

    ;(element as HeroSlideshowElement)._heroSlideshowCleanup = [
      () => {
        swiper.destroy(true, true)
      }
    ]
  },
  onDisconnected(element) {
    const cleanup = (element as HeroSlideshowElement)._heroSlideshowCleanup

    if (cleanup) {
      cleanup.forEach((fn) => fn())
      delete (element as HeroSlideshowElement)._heroSlideshowCleanup
    }
  }
})

interface HeroSlideshowElement extends HTMLElement {
  _heroSlideshowCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'hero-slideshow': typeof HeroSlideshow
  }
}
