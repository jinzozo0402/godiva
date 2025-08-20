export const HERO_SLIDESHOW_SELECTORS = {
  swiper: '[data-carousel]',
  pagination: '[data-carousel-pagination]',
  prev: '[data-carousel-navigation-prev]',
  next: '[data-carousel-navigation-next]'
} as const

export const HERO_SLIDESHOW_DEFAULTS = {
  autoplay: false,
  autoplaySpeed: 3000,
  minAutoplaySpeed: 1000,
  maxAutoplaySpeed: 9000
} as const
