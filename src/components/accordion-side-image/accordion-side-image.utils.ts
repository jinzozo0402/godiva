export const ACCORDION_SIDE_IMAGE_SELECTORS = {
  contentList: '[data-accordion-content-list]',
  contentItem: '[data-accordion-content-item]',
  contentTitle: '[data-accordion-content-title]',
  contentContent: '[data-accordion-content-content]',
  imageList: '[data-accordion-image-list]',
  imageItem: '[data-accordion-image-item]'
} as const

export const ACCORDION_SIDE_IMAGE_CLASSES = {
  active: 'is-active',
  activeImage: 'is-active-image'
} as const
