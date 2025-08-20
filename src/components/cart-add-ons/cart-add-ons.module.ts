import { buildComponent } from '#components/base'
import { CART_ADD_ONS_SELECTORS, cartAddOnsFormHandlers } from './cart-add-ons.utils'

import './cart-add-ons.css'

// Types
interface CartAddOnsElement extends HTMLElement {
  _cartAddOnsCleanup?: Array<() => void>
}

// Component
export const CartAddOns = buildComponent({
  name: 'cart-add-ons',
  onConnected(element) {
    const addToCartButton = element.querySelector<HTMLButtonElement>(CART_ADD_ONS_SELECTORS.addToCartButton)
    const productId = element.getAttribute('data-product-id')

    const cleanupFunctions: Array<() => void> = []

    // Setup event listeners for add to cart button
    if (addToCartButton && productId) {
      const handleClick = (event: Event) => cartAddOnsFormHandlers.handleFormSubmit(event, productId)

      addToCartButton.addEventListener('click', handleClick)
      cleanupFunctions.push(() => addToCartButton.removeEventListener('click', handleClick))
    }

    // Store cleanup functions
    ;(element as CartAddOnsElement)._cartAddOnsCleanup = cleanupFunctions
  },

  onDisconnected(element) {
    const cleanup = (element as CartAddOnsElement)._cartAddOnsCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as CartAddOnsElement)._cartAddOnsCleanup
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'cart-add-ons': typeof CartAddOns
  }
}
