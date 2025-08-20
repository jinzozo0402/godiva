export const CONTENT_SLIDESHOW_SELECTORS = {
  swiper: '[data-carousel]',
  pagination: '[data-carousel-pagination]',
  image: '[data-image]'
} as const

export const CONTENT_SLIDESHOW_CLASSES = {
  isActive: 'is-active'
} as const

export const CONTENT_SLIDESHOW_DEFAULTS = {
  autoplay: false,
  autoplaySpeed: 3000,
  minAutoplaySpeed: 1000,
  maxAutoplaySpeed: 9000
} as const
