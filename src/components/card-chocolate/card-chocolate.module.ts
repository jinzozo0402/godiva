import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation, Pagination } from 'swiper/modules'
import {
  CARD_CHOCOLATE_CLASSNAMES,
  CARD_CHOCOLATE_SELECTORS,
  calculateDescriptionHeight,
  setDescriptionCSSVariables
} from './card-chocolate.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './card-chocolate.css'

export const CardChocolate = buildComponent({
  name: 'card-chocolate',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(CARD_CHOCOLATE_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(CARD_CHOCOLATE_SELECTORS.pagination)
    const navigationPrevElement = element.querySelector<HTMLElement>(CARD_CHOCOLATE_SELECTORS.navigationPrev)
    const navigationNextElement = element.querySelector<HTMLElement>(CARD_CHOCOLATE_SELECTORS.navigationNext)
    const cardContentElement = element.querySelectorAll<HTMLElement>(CARD_CHOCOLATE_SELECTORS.cardContent)

    if (cardContentElement.length) {
      cardContentElement.forEach((item) => getHeightData(item))
    }

    if (swiperElement && paginationElement) {
      const swiper = new Swiper(swiperElement, {
        modules: [Pagination, Navigation, A11y],
        slidesPerView: 1,
        spaceBetween: 16,
        centeredSlides: true,
        loop: true,
        breakpoints: {
          768: {
            slidesPerView: 2.1
          },
          1024: {
            slidesPerView: 2,
            spaceBetween: 12
          },
          1280: {
            slidesPerView: 3,
            spaceBetween: 32
          }
        },
        a11y: {
          enabled: true
        },
        pagination: {
          el: paginationElement,
          clickable: true
        },
        ...(navigationNextElement &&
          navigationPrevElement && {
            navigation: {
              nextEl: navigationNextElement,
              prevEl: navigationPrevElement
            }
          }),
        on: {
          init: () => {
            requestAnimationFrame(() => {
              const swiperHeight = swiperElement.getBoundingClientRect().height
              const halfHeight = swiperHeight / 2

              element.style.setProperty('--card-chocolate-height', `${halfHeight}px`)
              setupHoverNavigation(element)
            })
          }
        }
      })

      ;(element as CardChocolateElement)._cardChocolateCleanup = [
        () => {
          swiper.destroy(true, true)
        }
      ]
    }
  },
  onDisconnected(element) {
    const cleanup = (element as CardChocolateElement)._cardChocolateCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as CardChocolateElement)._cardChocolateCleanup
    }
  }
})

function getHeightData(element: HTMLElement) {
  const height = calculateDescriptionHeight(element)

  setDescriptionCSSVariables(element, height)
}

function setupHoverNavigation(element: HTMLElement) {
  const handleMouseEnter = (slide: HTMLElement) => {
    const nextSlide = slide?.nextElementSibling
    const prevSlide = slide?.previousElementSibling

    if (
      (slide && slide.classList.contains('swiper-slide-prev')) ||
      (nextSlide && nextSlide.classList.contains('swiper-slide-prev'))
    ) {
      element.classList.add(CARD_CHOCOLATE_CLASSNAMES.showPrevButton)
    }

    if (
      (slide && slide.classList.contains('swiper-slide-next')) ||
      (prevSlide && prevSlide.classList.contains('swiper-slide-next'))
    ) {
      element.classList.add(CARD_CHOCOLATE_CLASSNAMES.showNextButton)
    }
  }

  const handleMouseLeave = () => {
    element.classList.remove(CARD_CHOCOLATE_CLASSNAMES.showPrevButton, CARD_CHOCOLATE_CLASSNAMES.showNextButton)
  }

  // Add event listeners to all slides
  const slides = element.querySelectorAll(CARD_CHOCOLATE_SELECTORS.cardChocolate)
  const eventListeners: Array<{ element: Element; type: string; handler: EventListener }> = []

  slides.forEach((slide) => {
    const mouseEnterHandler = () => handleMouseEnter(slide as HTMLElement)
    const mouseLeaveHandler = handleMouseLeave

    slide.addEventListener('mouseenter', mouseEnterHandler)
    slide.addEventListener('mouseleave', mouseLeaveHandler)

    eventListeners.push(
      { element: slide, type: 'mouseenter', handler: mouseEnterHandler },
      { element: slide, type: 'mouseleave', handler: mouseLeaveHandler }
    )
  })

  // Add cleanup for event listeners
  const cardChocolateElement = element as CardChocolateElement

  if (!cardChocolateElement._cardChocolateCleanup) {
    cardChocolateElement._cardChocolateCleanup = []
  }

  cardChocolateElement._cardChocolateCleanup.push(() => {
    eventListeners.forEach(({ element: el, type, handler }) => {
      el.removeEventListener(type, handler)
    })
  })
}

interface CardChocolateElement extends HTMLElement {
  _cardChocolateCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'card-chocolate': typeof CardChocolate
  }
}
