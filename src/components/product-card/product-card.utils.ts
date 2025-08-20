import type { CartResponse, ProductAddedEvent } from '#libs/product-form'
import { formHandlers, formUtils } from '#libs/product-form'

// Selectors
export const PRODUCT_CARD_SELECTORS = {
  form: '[data-product-card-form]',
  productCardImage: '[data-product-card-image]',
  productCardButton: '[data-product-card-button]'
} as const

export const PRODUCT_CARD_CLASSES = {
  isFocus: 'is-focus'
} as const

// Re-export types for backward compatibility
export type { CartResponse, ProductAddedEvent }

// Re-export shared form handlers
export { formHandlers }

// Product card specific form utilities
export const productCardFormUtils = {
  // Create form submit handler for product card forms
  createProductCardFormHandler(): (e: Event) => Promise<void> {
    return formUtils.createFormSubmitHandler()
  },

  // Create form submit handler with custom error handling for product cards
  createProductCardFormHandlerWithError(customErrorHandler?: (error: Error) => void): (e: Event) => Promise<void> {
    return formUtils.createFormSubmitHandlerWithError(customErrorHandler)
  }
}
