import { buildComponent } from '#components/base'
import {
  MAIN_CART_SELECTORS,
  fetchMainCartSection,
  hideMainCartLoading,
  removeCartItem,
  showMainCartLoading,
  updateCart,
  updateMainCartSectionDisplay
} from './main-cart.utils'

import './main-cart.css'

// Types
interface CartUpdateEvent extends CustomEvent {
  detail: {
    itemKey: string
    quantity: number
  }
}

interface CartRemoveEvent extends CustomEvent {
  detail: {
    itemKey: string
  }
}

interface ProductAddedEvent extends CustomEvent {
  detail: {
    cartData: Record<string, unknown>
    formData: Record<string, unknown>
  }
}

interface MainCartElement extends HTMLElement {
  _mainCartCleanup?: Array<() => void>
}

export const MainCart = buildComponent({
  name: 'main-cart',

  onConnected(element) {
    const cleanupFunctions: Array<() => void> = []

    // Helper function to update cart display
    const updateCartDisplay = async (cartData: Record<string, unknown>) => {
      try {
        showMainCartLoading(element)

        // Get section ID from main cart element
        const sectionId = element.getAttribute('data-section-id')

        if (!sectionId) {
          throw new Error('Section ID not found')
        }

        // Fetch only main cart section (optimized)
        const mainCartHtml = await fetchMainCartSection(sectionId)

        // Update only main cart display
        updateMainCartSectionDisplay(element, mainCartHtml)

        // Dispatch cart updated event
        const cartUpdatedEvent = new CustomEvent('cart:updated', {
          detail: { cartData }
        })

        window.dispatchEvent(cartUpdatedEvent)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to update cart display:', error)
        // Show error message to user instead of reloading
        const errorEvent = new CustomEvent('cart:error', {
          detail: { error: error instanceof Error ? error.message : 'Unknown error' },
          bubbles: true
        })

        element.dispatchEvent(errorEvent)
      } finally {
        hideMainCartLoading(element)
      }
    }

    // Cart update logic
    const cartUpdateHandler = {
      async handleQuantityUpdate(itemKey: string, quantity: number) {
        const cartData = await updateCart(itemKey, quantity)

        await updateCartDisplay(cartData)
      },

      async handleItemRemove(itemKey: string) {
        const cartData = await removeCartItem(itemKey)

        await updateCartDisplay(cartData)
      },

      async handleProductAdded(event: ProductAddedEvent) {
        const { cartData } = event.detail

        await updateCartDisplay(cartData)
      }
    }

    // Event handlers
    const eventHandlers = {
      handleQuantityChanged: (event: CartUpdateEvent) => {
        const { itemKey, quantity } = event.detail

        cartUpdateHandler.handleQuantityUpdate(itemKey, quantity)
      },

      handleItemRemoved: (event: CartRemoveEvent) => {
        const { itemKey } = event.detail

        cartUpdateHandler.handleItemRemove(itemKey)
      },

      handleProductAdded: (event: ProductAddedEvent) => {
        cartUpdateHandler.handleProductAdded(event)
      },

      handleRemoveButtonClick: (removeButton: HTMLElement, e: Event) => {
        e.preventDefault()
        const itemKey = removeButton.getAttribute('data-line-item-key')

        if (itemKey) {
          const removeEvent = new CustomEvent('cart:item-removed', {
            detail: { itemKey },
            bubbles: true
          }) as CartRemoveEvent

          element.dispatchEvent(removeEvent)
        }
      }
    }

    // Setup event listeners
    const setupEventListeners = () => {
      // Quantity change listener
      element.addEventListener('quantity:changed', eventHandlers.handleQuantityChanged as EventListener)
      cleanupFunctions.push(() => {
        element.removeEventListener('quantity:changed', eventHandlers.handleQuantityChanged as EventListener)
      })

      // Item removed listener
      element.addEventListener('cart:item-removed', eventHandlers.handleItemRemoved as EventListener)
      cleanupFunctions.push(() => {
        element.removeEventListener('cart:item-removed', eventHandlers.handleItemRemoved as EventListener)
      })

      // Product added listener
      window.addEventListener('product:added', eventHandlers.handleProductAdded as EventListener)
      cleanupFunctions.push(() => {
        window.removeEventListener('product:added', eventHandlers.handleProductAdded as EventListener)
      })

      // Error listener
      const errorHandler = ((event: CustomEvent) => {
        // eslint-disable-next-line no-console
        console.error('Cart error:', event.detail.error)
        // Handle error display here (e.g., show toast notification)
      }) as EventListener

      element.addEventListener('cart:error', errorHandler)
      cleanupFunctions.push(() => {
        element.removeEventListener('cart:error', errorHandler)
      })

      // Remove buttons (delegated event handling)
      const clickHandler = (e: Event) => {
        const target = e.target as HTMLElement
        const removeButton = target.closest<HTMLElement>(MAIN_CART_SELECTORS.CART_ITEM_REMOVE)

        if (removeButton) {
          eventHandlers.handleRemoveButtonClick(removeButton, e)
        }
      }

      element.addEventListener('click', clickHandler)
      cleanupFunctions.push(() => {
        element.removeEventListener('click', clickHandler)
      })
    }

    // Initialize
    setupEventListeners()

    // Store cleanup functions
    ;(element as MainCartElement)._mainCartCleanup = cleanupFunctions
  },

  onDisconnected(element) {
    const cleanup = (element as MainCartElement)._mainCartCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as MainCartElement)._mainCartCleanup
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'main-cart': typeof MainCart
  }
}
