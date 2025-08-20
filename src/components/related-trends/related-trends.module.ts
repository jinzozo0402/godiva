import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation, Pagination } from 'swiper/modules'
import { RELATED_TRENDS_CLASSNAMES, RELATED_TRENDS_SELECTORS } from './related-trends.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './related-trends.css'

interface ExtendedSwiper extends Swiper {
  _intersectionObserver?: IntersectionObserver
}

export const RelatedTrends = buildComponent({
  name: 'related-trends',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(RELATED_TRENDS_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(RELATED_TRENDS_SELECTORS.pagination)
    const navigationPrevElement = element.querySelector<HTMLElement>(RELATED_TRENDS_SELECTORS.navigationPrev)
    const navigationNextElement = element.querySelector<HTMLElement>(RELATED_TRENDS_SELECTORS.navigationNext)

    if (swiperElement && paginationElement) {
      const swiper = new Swiper(swiperElement, {
        modules: [Pagination, Navigation, A11y],
        slidesPerView: 1,
        spaceBetween: 16,
        freeMode: true,
        breakpoints: {
          768: {
            slidesPerView: 2
          },
          1024: {
            slidesPerView: 3,
            spaceBetween: 24
          },
          1280: {
            slidesPerView: 4,
            spaceBetween: 32
          },
          1700: {
            slidesPerView: 3,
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
              setupIntersectionObserver(swiper as ExtendedSwiper)
              setupHoverNavigation(element, swiper as ExtendedSwiper)
            }, 100)
          },
          slideChange: () => {
            setTimeout(() => {
              updateFirstLastClasses(swiper as ExtendedSwiper)
            }, 50)
          }
        }
      })

      ;(element as RelatedTrendsElement)._relatedTrendsCleanup = [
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
    const cleanup = (element as RelatedTrendsElement)._relatedTrendsCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as RelatedTrendsElement)._relatedTrendsCleanup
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
  const element = swiper.el.closest('related-trends') as HTMLElement

  if (!element) return

  const activeSlides = element.querySelectorAll<HTMLElement>('[data-active="true"]')
  const firstActiveSlide = activeSlides[0]
  const lastActiveSlide = activeSlides[activeSlides.length - 1]

  const isAtStart = swiper.isBeginning
  const isAtEnd = swiper.isEnd

  const allSlides = element.querySelectorAll<HTMLElement>(RELATED_TRENDS_SELECTORS.swiperSlide)

  allSlides.forEach((slide) => {
    ;(slide as HTMLElement).classList.remove(RELATED_TRENDS_CLASSNAMES.isFirst, RELATED_TRENDS_CLASSNAMES.isLast)
  })

  if (firstActiveSlide && !isAtStart) {
    ;(firstActiveSlide as HTMLElement).classList.add(RELATED_TRENDS_CLASSNAMES.isFirst)
  }

  if (lastActiveSlide && !isAtEnd) {
    ;(lastActiveSlide as HTMLElement).classList.add(RELATED_TRENDS_CLASSNAMES.isLast)
  }
}

function setupHoverNavigation(element: HTMLElement, swiper: ExtendedSwiper) {
  const handleMouseEnter = (slide: HTMLElement) => {
    const activeSlides = element.querySelectorAll<HTMLElement>('[data-active="true"]')
    const firstActiveSlide = activeSlides[0]
    const lastActiveSlide = activeSlides[activeSlides.length - 1]

    const isAtStart = swiper.isBeginning
    const isAtEnd = swiper.isEnd

    element.classList.remove(
      RELATED_TRENDS_CLASSNAMES.showPrevButton,
      RELATED_TRENDS_CLASSNAMES.showNextButton,
      RELATED_TRENDS_CLASSNAMES.isAtStart,
      RELATED_TRENDS_CLASSNAMES.isAtEnd
    )

    if (slide === firstActiveSlide) {
      element.classList.add(RELATED_TRENDS_CLASSNAMES.showPrevButton)
      if (isAtStart) {
        element.classList.add(RELATED_TRENDS_CLASSNAMES.isAtStart)
      }
    }

    if (slide === lastActiveSlide) {
      element.classList.add(RELATED_TRENDS_CLASSNAMES.showNextButton)
      if (isAtEnd) {
        element.classList.add(RELATED_TRENDS_CLASSNAMES.isAtEnd)
      }
    }
  }

  const handleMouseLeave = () => {
    element.classList.remove(
      RELATED_TRENDS_CLASSNAMES.showPrevButton,
      RELATED_TRENDS_CLASSNAMES.showNextButton,
      RELATED_TRENDS_CLASSNAMES.isAtStart,
      RELATED_TRENDS_CLASSNAMES.isAtEnd
    )
  }

  const slides = element.querySelectorAll<HTMLElement>(RELATED_TRENDS_SELECTORS.swiperSlide)

  slides.forEach((slide) => {
    const slideEl = slide as HTMLElement

    slideEl.addEventListener('mouseenter', () => handleMouseEnter(slideEl))
    slideEl.addEventListener('mouseleave', handleMouseLeave)
    slideEl.addEventListener('focusin', () => handleMouseEnter(slideEl))
    slideEl.addEventListener('focusout', handleMouseLeave)
  })
}

interface RelatedTrendsElement extends HTMLElement {
  _relatedTrendsCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'related-trends': typeof RelatedTrends
  }
}
