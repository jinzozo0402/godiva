import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Autoplay, EffectCreative, EffectFade, Pagination } from 'swiper/modules'
import { ContentSlideshowPropsSchema } from './content-slideshow.schema'
import { CONTENT_SLIDESHOW_CLASSES, CONTENT_SLIDESHOW_SELECTORS } from './content-slideshow.utils'

import 'swiper/css'
import 'swiper/css/effect-creative'
import 'swiper/css/effect-fade'
import 'swiper/css/pagination'
import './content-slideshow.css'

export const ContentSlideshow = buildComponent({
  name: 'content-slideshow',
  propsSchema: ContentSlideshowPropsSchema,
  onConnected(element) {
    if (!element.props) {
      return
    }

    const { autoplay, autoplaySpeed } = element.props

    const swiperElement = element.querySelector<HTMLElement>(CONTENT_SLIDESHOW_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(CONTENT_SLIDESHOW_SELECTORS.pagination)

    if (swiperElement && paginationElement) {
      const swiper = new Swiper(swiperElement, {
        modules: [A11y, Autoplay, EffectFade, Pagination, EffectCreative],
        loop: true,
        autoHeight: true,
        speed: 100,
        parallax: true,
        a11y: {
          enabled: true
        },
        pagination: {
          el: paginationElement,
          clickable: true
        },
        grabCursor: true,
        effect: 'creative',
        creativeEffect: {
          prev: {
            shadow: true,
            translate: ['-100%', 0, 0]
          },
          next: {
            translate: ['100%', 0, 0]
          }
        },
        breakpoints: {
          990: {
            speed: 2000
          }
        },
        on: {
          init: () => {
            requestAnimationFrame(() => {
              handleImages(element, swiper)
            })
          },
          slideChangeTransitionStart: () => {
            handleImages(element, swiper)
          }
        },
        ...(autoplay && {
          autoplay: {
            delay: autoplaySpeed,
            disableOnInteraction: false
          }
        })
      })

      ;(element as ContentSlideshowElement)._contentSlideshowCleanup = [
        () => {
          swiper.destroy(true, true)
        }
      ]
    }
  },
  onDisconnected(element) {
    const cleanup = (element as ContentSlideshowElement)._contentSlideshowCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as ContentSlideshowElement)._contentSlideshowCleanup
    }
  }
})

function handleImages(element: HTMLElement, swiper: InstanceType<typeof Swiper>) {
  const imageElement = element.querySelectorAll<HTMLElement>(CONTENT_SLIDESHOW_SELECTORS.image)

  if (!imageElement.length) return
  const activeIndex = swiper.realIndex

  imageElement.forEach((item) => {
    item.classList.remove(CONTENT_SLIDESHOW_CLASSES.isActive)
  })

  imageElement[activeIndex]?.classList.add(CONTENT_SLIDESHOW_CLASSES.isActive)
}

interface ContentSlideshowElement extends HTMLElement {
  _contentSlideshowCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'content-slideshow': typeof ContentSlideshow
  }
}
