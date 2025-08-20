import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation, Pagination } from 'swiper/modules'
import { RELATED_NEWS_CLASSNAMES, RELATED_NEWS_SELECTORS } from './related-news.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './related-news.css'

interface ExtendedSwiper extends Swiper {
  _intersectionObserver?: IntersectionObserver
}

export const RelatedNews = buildComponent({
  name: 'related-news',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(RELATED_NEWS_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(RELATED_NEWS_SELECTORS.pagination)
    const navigationPrevElement = element.querySelector<HTMLElement>(RELATED_NEWS_SELECTORS.navigationPrev)
    const navigationNextElement = element.querySelector<HTMLElement>(RELATED_NEWS_SELECTORS.navigationNext)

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
            slidesPerView: 3,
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

      ;(element as RelatedNewsElement)._relatedNewsCleanup = [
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
    const cleanup = (element as RelatedNewsElement)._relatedNewsCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as RelatedNewsElement)._relatedNewsCleanup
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
  const element = swiper.el.closest('related-news') as HTMLElement

  if (!element) return

  const activeSlides = element.querySelectorAll<HTMLElement>('[data-active="true"]')
  const firstActiveSlide = activeSlides[0]
  const lastActiveSlide = activeSlides[activeSlides.length - 1]

  const isAtStart = swiper.isBeginning
  const isAtEnd = swiper.isEnd

  const allSlides = element.querySelectorAll<HTMLElement>(RELATED_NEWS_SELECTORS.swiperSlide)

  allSlides.forEach((slide) => {
    ;(slide as HTMLElement).classList.remove(RELATED_NEWS_CLASSNAMES.isFirst, RELATED_NEWS_CLASSNAMES.isLast)
  })

  if (firstActiveSlide && !isAtStart) {
    ;(firstActiveSlide as HTMLElement).classList.add(RELATED_NEWS_CLASSNAMES.isFirst)
  }

  if (lastActiveSlide && !isAtEnd) {
    ;(lastActiveSlide as HTMLElement).classList.add(RELATED_NEWS_CLASSNAMES.isLast)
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
      RELATED_NEWS_CLASSNAMES.showPrevButton,
      RELATED_NEWS_CLASSNAMES.showNextButton,
      RELATED_NEWS_CLASSNAMES.isAtStart,
      RELATED_NEWS_CLASSNAMES.isAtEnd
    )

    if (slide === firstActiveSlide) {
      element.classList.add(RELATED_NEWS_CLASSNAMES.showPrevButton)
      if (isAtStart) {
        element.classList.add(RELATED_NEWS_CLASSNAMES.isAtStart)
      }
    }

    if (slide === lastActiveSlide) {
      element.classList.add(RELATED_NEWS_CLASSNAMES.showNextButton)
      if (isAtEnd) {
        element.classList.add(RELATED_NEWS_CLASSNAMES.isAtEnd)
      }
    }
  }

  const handleMouseLeave = () => {
    element.classList.remove(
      RELATED_NEWS_CLASSNAMES.showPrevButton,
      RELATED_NEWS_CLASSNAMES.showNextButton,
      RELATED_NEWS_CLASSNAMES.isAtStart,
      RELATED_NEWS_CLASSNAMES.isAtEnd
    )
  }

  const slides = element.querySelectorAll<HTMLElement>(RELATED_NEWS_SELECTORS.swiperSlide)

  slides.forEach((slide) => {
    const slideEl = slide as HTMLElement

    slideEl.addEventListener('mouseenter', () => handleMouseEnter(slideEl))
    slideEl.addEventListener('mouseleave', handleMouseLeave)
    slideEl.addEventListener('focusin', () => handleMouseEnter(slideEl))
    slideEl.addEventListener('focusout', handleMouseLeave)
  })
}

interface RelatedNewsElement extends HTMLElement {
  _relatedNewsCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'related-news': typeof RelatedNews
  }
}
