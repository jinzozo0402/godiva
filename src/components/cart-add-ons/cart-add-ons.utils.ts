import type { AddToCartOptions, CartResponse, ProductAddedEvent } from '#libs/product-form'
import { addToCartUtils } from '#libs/product-form'

// Selectors
export const CART_ADD_ONS_SELECTORS = {
  addToCartButton: '[data-atc-btn]'
} as const

// Re-export types for backward compatibility
export type { CartResponse, ProductAddedEvent }

// Re-export shared functions with cart-add-ons specific wrapper
export const cartAddOnsAPI = {
  async addToCart(options: AddToCartOptions): Promise<CartResponse> {
    return addToCartUtils.addToCartByProductId(options)
  }
}

// Re-export form handlers with cart-add-ons specific wrapper
export const cartAddOnsFormHandlers = {
  async handleFormSubmit(event: Event, productId: string): Promise<void> {
    const handler = addToCartUtils.createAddToCartButtonHandler(productId)

    await handler(event)
  }
}
