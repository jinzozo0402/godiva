import { buildComponent } from '#components/base'
import { TestimonialScrollPropsSchema } from './testimonial-scroll.schema'
import { TestimonialScrollSelector } from './testimonial-scroll.utils'

import Swiper from 'swiper'
import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import { A11y, Autoplay, Pagination } from 'swiper/modules'
import './testimonial-scroll.css'

export const TestimonialScroll = buildComponent({
  name: 'testimonial-scroll',
  propsSchema: TestimonialScrollPropsSchema,
  onConnected(element) {
    if (!element.props) {
      return
    }

    const { speed } = element.props
    const swiperElement = element.querySelector<HTMLElement>(TestimonialScrollSelector.carousel)
    const paginationElement = element.querySelector<HTMLElement>(TestimonialScrollSelector.pagination)

    if (!swiperElement) {
      return
    }

    const swiper = createSwiperInstance(swiperElement, paginationElement, speed)
    const { disableAutoplay, setupEventListeners } = createAutoplayController(swiper)

    setupEventListeners()
    setupPaginationHandlers(swiper, disableAutoplay)

    // Store cleanup function
    ;(element as TestimonialScrollElement)._testimonialScrollCleanup = [() => swiper.destroy(true, true)]
  }
})

// Helper functions
function createSwiperInstance(swiperElement: HTMLElement, paginationElement: HTMLElement | null, speed: number) {
  const options = {
    modules: [Pagination, Autoplay, A11y],
    slidesPerView: 'auto' as const,
    spaceBetween: 20,
    allowTouchMove: false,
    centeredSlides: true,
    breakpoints: {
      1024: {
        spaceBetween: 64
      }
    },
    a11y: {
      enabled: true
    },
    hashNavigation: {
      watchState: true
    },
    pagination: {
      el: paginationElement,
      clickable: true
    },
    loop: true,
    speed: speed || 300,
    autoplay: {
      delay: 1,
      disableOnInteraction: false
    }
  }

  return new Swiper(swiperElement, options)
}

function createAutoplayController(swiper: Swiper) {
  let autoplayDisabledByUser = false

  function disableAutoplay() {
    if (!autoplayDisabledByUser && swiper.autoplay) {
      swiper.autoplay.stop()
      swiper.params.speed = 300
      autoplayDisabledByUser = true

      swiper.update()
    }
  }

  function setupEventListeners() {
    swiper.on('touchStart', disableAutoplay)
    swiper.on('slideChangeTransitionStart', () => {
      const hasTouchMovement = swiper.touches && swiper.touches.startX !== swiper.touches.currentX

      if (hasTouchMovement) {
        disableAutoplay()
      }
    })
  }

  return { disableAutoplay, setupEventListeners }
}

function setupPaginationHandlers(swiper: Swiper, disableAutoplay: () => void) {
  const paginationBullets = swiper.el.querySelectorAll<HTMLElement>(TestimonialScrollSelector.paginationBullet)

  paginationBullets.forEach((bullet, index) => {
    bullet.addEventListener('click', () => {
      disableAutoplay()
      swiper.slideToLoop(index, 300)
    })
  })
}

interface TestimonialScrollElement extends HTMLElement {
  _testimonialScrollCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'testimonial-scroll': typeof TestimonialScroll
  }
}
