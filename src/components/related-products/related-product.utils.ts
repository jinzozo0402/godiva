export const RELATED_PRODUCTS_SELECTORS = {
  swiper: '[data-carousel]',
  pagination: '[data-carousel-pagination]',
  navigationPrev: '[data-carousel-navigation-prev]',
  navigationNext: '[data-carousel-navigation-next]',
  productCard: '[data-product-card]',
  swiperSlide: '.swiper-slide'
} as const

export const RELATED_PRODUCTS_CLASSNAMES = {
  showPrevButton: 'show-prev-button',
  showNextButton: 'show-next-button',
  isFirst: 'is-first',
  isLast: 'is-last',
  isAtStart: 'is-at-start',
  isAtEnd: 'is-at-end'
} as const

export interface HeightData {
  itemHeight: number
  itemWidth: number
  maxHeight: number
}

export const calculateRelatedProductsHeight = (swiperElement: HTMLElement): HeightData | null => {
  const items = swiperElement.querySelectorAll<HTMLElement>(RELATED_PRODUCTS_SELECTORS.swiperSlide)

  if (items.length === 0) return null

  const firstItem = items[0]

  if (!firstItem) return null

  const itemHeight = firstItem.getBoundingClientRect().height
  const itemWidth = firstItem.getBoundingClientRect().width

  const maxHeight = Math.max(...Array.from(items).map((item) => item.getBoundingClientRect().height))

  return { itemHeight, itemWidth, maxHeight }
}

export const setRelatedProductsCSSVariables = (element: HTMLElement, heightData: HeightData): void => {
  element.style.setProperty('--related-products-item-height', `${heightData.itemHeight}px`)
  element.style.setProperty('--related-products-item-width', `${heightData.itemWidth}px`)
  element.style.setProperty('--related-products-container-height', `${heightData.maxHeight}px`)
}
