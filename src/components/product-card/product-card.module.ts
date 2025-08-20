import { buildComponent } from '#components/base'
import { PRODUCT_CARD_SELECTORS, formHandlers } from './product-card.utils'

// Types
interface ProductCardElement extends HTMLElement {
  _productCardCleanup?: Array<() => void>
}

// Component
export const ProductCard = buildComponent({
  name: 'product-card',

  onConnected(element) {
    const forms = element.querySelectorAll<HTMLFormElement>(PRODUCT_CARD_SELECTORS.form)

    const cleanupFunctions: Array<() => void> = []

    // Setup form event listeners
    forms.forEach((form) => {
      form.addEventListener('submit', formHandlers.handleFormSubmit)
      cleanupFunctions.push(() => {
        form.removeEventListener('submit', formHandlers.handleFormSubmit)
      })
    })

    // Store cleanup functions
    ;(element as ProductCardElement)._productCardCleanup = cleanupFunctions
  },

  onDisconnected(element) {
    const cleanup = (element as ProductCardElement)._productCardCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as ProductCardElement)._productCardCleanup
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'product-card': typeof ProductCard
  }
}
