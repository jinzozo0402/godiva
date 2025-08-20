export const RELATED_TRENDS_SELECTORS = {
  swiper: '[data-carousel]',
  pagination: '[data-carousel-pagination]',
  navigationPrev: '[data-carousel-navigation-prev]',
  navigationNext: '[data-carousel-navigation-next]',
  swiperSlide: '.swiper-slide'
} as const

export const RELATED_TRENDS_CLASSNAMES = {
  showPrevButton: 'show-prev-button',
  showNextButton: 'show-next-button',
  isFirst: 'is-first',
  isLast: 'is-last',
  isAtStart: 'is-at-start',
  isAtEnd: 'is-at-end'
} as const
