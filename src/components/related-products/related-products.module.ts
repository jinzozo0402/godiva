import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation, Pagination } from 'swiper/modules'
import { RELATED_PRODUCTS_CLASSNAMES, RELATED_PRODUCTS_SELECTORS } from './related-product.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './related-products.css'

// Extend Swiper interface to include our custom property
interface ExtendedSwiper extends Swiper {
  _intersectionObserver?: IntersectionObserver
}

export const RelatedProducts = buildComponent({
  name: 'related-products',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(RELATED_PRODUCTS_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(RELATED_PRODUCTS_SELECTORS.pagination)
    const navigationPrevElement = element.querySelector<HTMLElement>(RELATED_PRODUCTS_SELECTORS.navigationPrev)
    const navigationNextElement = element.querySelector<HTMLElement>(RELATED_PRODUCTS_SELECTORS.navigationNext)

    if (!swiperElement) {
      return
    }

    if (swiperElement && paginationElement) {
      const swiper = new Swiper(swiperElement, {
        modules: [Pagination, Navigation, A11y],
        slidesPerView: 2,
        spaceBetween: 16,
        freeMode: true,
        breakpoints: {
          768: {
            slidesPerView: 3
          },
          1024: {
            slidesPerView: 4,
            spaceBetween: 24
          },
          1280: {
            slidesPerView: 4,
            spaceBetween: 32
          },
          1700: {
            cssMode: true
          }
        },
        a11y: {
          enabled: true
        },
        pagination: {
          el: paginationElement,
          clickable: true
        },
        navigation: {
          nextEl: navigationNextElement,
          prevEl: navigationPrevElement
        },
        on: {
          init: () => {
            setTimeout(() => {
              const firstImage = element.querySelector('[data-product-card-image]') as HTMLElement

              if (firstImage) {
                const imageHeight = firstImage.getBoundingClientRect().height
                const halfHeight = imageHeight / 2

                element.style.setProperty('--related-products-item-image', `${halfHeight}px`)
              }

              setupIntersectionObserver(swiper as ExtendedSwiper)

              setupHoverNavigation(element, swiper as ExtendedSwiper)
            }, 100)
          },
          slideChange: () => {
            // Update first/last classes when slide changes
            setTimeout(() => {
              updateFirstLastClasses(swiper as ExtendedSwiper)
            }, 50)
          }
        }
      })

      ;(element as RelatedProductsElement)._relatedProductsCleanup = [
        () => {
          const extendedSwiper = swiper as ExtendedSwiper

          if (extendedSwiper._intersectionObserver) {
            extendedSwiper._intersectionObserver.disconnect()
          }

          swiper.destroy(true, true)
        }
      ]
    }
  },
  onDisconnected(element) {
    const cleanup = (element as RelatedProductsElement)._relatedProductsCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as RelatedProductsElement)._relatedProductsCleanup
    }
  }
})

function setupIntersectionObserver(swiper: ExtendedSwiper) {
  if (swiper._intersectionObserver) {
    swiper._intersectionObserver.disconnect()
  }

  const swiperContainer = swiper.el

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const slide = entry.target as HTMLElement

        if (entry.isIntersecting) {
          slide.setAttribute('data-active', 'true')
        } else {
          slide.setAttribute('data-active', 'false')
        }
      })

      // Update first/last classes after intersection changes
      updateFirstLastClasses(swiper)
    },
    {
      root: swiperContainer,
      rootMargin: '0px',
      threshold: 0.1
    }
  )

  swiper.slides.forEach((slide) => {
    observer.observe(slide)
  })

  swiper._intersectionObserver = observer
}

function updateFirstLastClasses(swiper: ExtendedSwiper) {
  const element = swiper.el.closest('related-products') as HTMLElement

  if (!element) return

  const activeSlides = element.querySelectorAll('[data-active="true"]')
  const firstActiveSlide = activeSlides[0]
  const lastActiveSlide = activeSlides[activeSlides.length - 1]

  // Check if swiper is at the beginning or end of the entire list
  const isAtStart = swiper.isBeginning
  const isAtEnd = swiper.isEnd

  // Remove existing classes from all slides
  const allSlides = element.querySelectorAll(RELATED_PRODUCTS_SELECTORS.productCard)

  allSlides.forEach((slide) => {
    slide.classList.remove(RELATED_PRODUCTS_CLASSNAMES.isFirst, RELATED_PRODUCTS_CLASSNAMES.isLast)
  })

  // Add classes to current first and last active slides
  // Only add is-first if not at the beginning of the entire list
  if (firstActiveSlide && !isAtStart) {
    firstActiveSlide.classList.add(RELATED_PRODUCTS_CLASSNAMES.isFirst)
  }

  // Only add is-last if not at the end of the entire list
  if (lastActiveSlide && !isAtEnd) {
    lastActiveSlide.classList.add(RELATED_PRODUCTS_CLASSNAMES.isLast)
  }
}

function setupHoverNavigation(element: HTMLElement, swiper: ExtendedSwiper) {
  const handleMouseEnter = (slide: HTMLElement) => {
    const activeSlides = element.querySelectorAll('[data-active="true"]')
    const firstActiveSlide = activeSlides[0]
    const lastActiveSlide = activeSlides[activeSlides.length - 1]

    // Check swiper position
    const isAtStart = swiper.isBeginning
    const isAtEnd = swiper.isEnd

    // Remove existing position classes
    element.classList.remove(RELATED_PRODUCTS_CLASSNAMES.isAtStart, RELATED_PRODUCTS_CLASSNAMES.isAtEnd)

    if (slide === firstActiveSlide) {
      element.classList.add(RELATED_PRODUCTS_CLASSNAMES.showPrevButton)

      // Add position class based on swiper state
      if (isAtStart) {
        element.classList.add(RELATED_PRODUCTS_CLASSNAMES.isAtStart)
      }
    }

    if (slide === lastActiveSlide) {
      element.classList.add(RELATED_PRODUCTS_CLASSNAMES.showNextButton)

      // Add position class based on swiper state
      if (isAtEnd) {
        element.classList.add(RELATED_PRODUCTS_CLASSNAMES.isAtEnd)
      }
    }
  }

  const handleMouseLeave = () => {
    element.classList.remove(
      RELATED_PRODUCTS_CLASSNAMES.showPrevButton,
      RELATED_PRODUCTS_CLASSNAMES.showNextButton,
      RELATED_PRODUCTS_CLASSNAMES.isAtStart,
      RELATED_PRODUCTS_CLASSNAMES.isAtEnd
    )
  }

  // Add event listeners to all slides
  const slides = element.querySelectorAll(RELATED_PRODUCTS_SELECTORS.productCard)

  slides.forEach((slide) => {
    slide.addEventListener('mouseenter', () => handleMouseEnter(slide as HTMLElement))
    slide.addEventListener('mouseleave', handleMouseLeave)
  })
}

interface RelatedProductsElement extends HTMLElement {
  _relatedProductsCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'related-products': typeof RelatedProducts
  }
}
