import type { CartResponse, ProductAddedEvent } from '#libs/product-form'
import { formHandlers } from '#libs/product-form'

// Selectors
export const MAIN_PRODUCT_SELECTORS = {
  form: '.js-product-form',
  stickyWrapper: '[data-sticky-wrapper]',
  stickyElement: '[data-sticky-element]',
  variantPicker: 'variant-picker',
  collapsibleItems: 'collapsible-item'
} as const

// Re-export types for backward compatibility
export type { CartResponse, ProductAddedEvent }

// Re-export shared form handlers
export { formHandlers }

// Intersection observer utilities
export const intersectionUtils = {
  createStickyObserver(stickyWrapper: HTMLElement): IntersectionObserver {
    return new window.IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            stickyWrapper.classList.add('is-sticky')
          } else {
            stickyWrapper.classList.remove('is-sticky')
          }
        })
      },
      {
        threshold: 0,
        rootMargin: '-1px 0px 0px 0px'
      }
    )
  }
}
