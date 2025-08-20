export const CARD_CHOCOLATE_SELECTORS = {
  swiper: '[data-carousel]',
  pagination: '[data-carousel-pagination]',
  navigationPrev: '[data-carousel-navigation-prev]',
  navigationNext: '[data-carousel-navigation-next]',
  cardChocolate: '[data-card-chocolate]',
  swiperSlide: '.swiper-slide',
  cardDescription: '[data-description]',
  cardContent: '[data-content]'
} as const

export const CARD_CHOCOLATE_CLASSNAMES = {
  showPrevButton: 'show-prev-button',
  showNextButton: 'show-next-button'
} as const

export interface HeightData {
  height: number
}

export const calculateDescriptionHeight = (element: HTMLElement): HeightData => {
  const item = element.querySelector<HTMLElement>(CARD_CHOCOLATE_SELECTORS.cardDescription)

  const height = item?.getBoundingClientRect().height ?? 0

  return { height }
}

export const setDescriptionCSSVariables = (element: HTMLElement, heightData: HeightData): void => {
  element.style.setProperty('--card-description-height', `${heightData.height}px`)
}
