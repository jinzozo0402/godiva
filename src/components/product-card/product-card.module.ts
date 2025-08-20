import { buildComponent } from '#components/base'
import { PRODUCT_CARD_CLASSES, PRODUCT_CARD_SELECTORS, formHandlers } from './product-card.utils'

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

    // Focusin / focusout handlers
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement

      if (
        target.matches(PRODUCT_CARD_SELECTORS.productCardImage) ||
        target.matches(PRODUCT_CARD_SELECTORS.productCardButton)
      ) {
        element.classList.add(PRODUCT_CARD_CLASSES.isFocus)
      }
    }

    const handleFocusOut = (e: FocusEvent) => {
      const nextFocused = e.relatedTarget as HTMLElement | null

      // Only remove isFocus if focus leaves the card completely
      if (!nextFocused || !element.contains(nextFocused)) {
        element.classList.remove(PRODUCT_CARD_CLASSES.isFocus)
      }
    }

    element.addEventListener('focusin', handleFocusIn)
    element.addEventListener('focusout', handleFocusOut)

    // Add cleanup for focus listeners
    cleanupFunctions.push(() => {
      element.removeEventListener('focusin', handleFocusIn)
      element.removeEventListener('focusout', handleFocusOut)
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
