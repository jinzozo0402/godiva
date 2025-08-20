import { buildComponent } from '#components/base'
import { createFocusTrap } from 'focus-trap'
import {
  CART_DRAWER_CLASSES,
  CART_DRAWER_SELECTORS,
  fetchCartDrawerSection,
  hideCartDrawerLoading,
  removeCartItem,
  showCartDrawerLoading,
  updateCart,
  updateCartDrawerDisplay
} from './cart-drawer.utils'

import './cart-drawer.css'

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

interface CartEmptyEvent extends CustomEvent {
  detail: {
    element: HTMLElement
  }
}

interface ProductAddedEvent extends CustomEvent {
  detail: {
    cartData: Record<string, unknown>
    formData: Record<string, unknown>
  }
}

interface CartDrawerElement extends HTMLElement {
  _cartDrawerCleanup?: Array<() => void>
}

export const CartDrawer = buildComponent({
  name: 'cart-drawer',

  onConnected(element) {
    const cartToggles = document.querySelectorAll<HTMLElement>(CART_DRAWER_SELECTORS.CART_TOGGLE)
    const closeButtons = element.querySelectorAll<HTMLElement>(CART_DRAWER_SELECTORS.CLOSE_BUTTON)
    const overlay = document.querySelector<HTMLElement>(CART_DRAWER_SELECTORS.OVERLAY)

    const cartTrap = createFocusTrap(element, {
      allowOutsideClick: true
    })

    const cleanupFunctions: Array<() => void> = []

    // Cart drawer state management
    const cartDrawerState = {
      close: () => {
        element.classList.remove(CART_DRAWER_CLASSES.isOpen)
        overlay?.classList.remove('is-active')
        document.body.classList.remove(CART_DRAWER_CLASSES.bodyLocked)

        cartTrap.deactivate()
      },
      open: () => {
        element.classList.add(CART_DRAWER_CLASSES.isOpen)
        overlay?.classList.add('is-active')
        document.body.classList.add(CART_DRAWER_CLASSES.bodyLocked)

        cartTrap.activate()
      }
    }

    // Helper function to update cart drawer display
    const updateCartDrawerDisplayHelper = async (cartData: Record<string, unknown>) => {
      try {
        showCartDrawerLoading(element)

        // Get section ID from cart drawer element
        const sectionId = element.getAttribute('data-section-id')

        if (!sectionId) {
          throw new Error('Section ID not found')
        }

        // Fetch only cart drawer section (optimized)
        const cartDrawerHtml = await fetchCartDrawerSection(sectionId)

        // Update only cart drawer display
        updateCartDrawerDisplay(element, cartDrawerHtml)

        // Dispatch cart updated event
        const cartUpdatedEvent = new CustomEvent('cart:updated', {
          detail: { cartData }
        })

        window.dispatchEvent(cartUpdatedEvent)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Failed to update cart drawer display:', error)
        // Show error message to user instead of reloading
        const errorEvent = new CustomEvent('cart:error', {
          detail: { error: error instanceof Error ? error.message : 'Unknown error' },
          bubbles: true
        })

        element.dispatchEvent(errorEvent)
      } finally {
        hideCartDrawerLoading(element)
      }
    }

    // Cart update logic
    const cartUpdateHandler = {
      async updateCartData(cartData: Record<string, unknown>) {
        await updateCartDrawerDisplayHelper(cartData)
      },

      async handleQuantityUpdate(itemKey: string, quantity: number) {
        const cartData = await updateCart(itemKey, quantity)

        await updateCartDrawerDisplayHelper(cartData)
      },

      async handleItemRemove(itemKey: string) {
        const cartData = await removeCartItem(itemKey)

        await updateCartDrawerDisplayHelper(cartData)
      },

      async handleProductAdded(event: ProductAddedEvent) {
        try {
          const { cartData } = event.detail

          await updateCartDrawerDisplayHelper(cartData)

          // Open drawer
          cartDrawerState.open()
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Failed to handle product added:', error)
          // Show error message to user instead of reloading
          const errorEvent = new CustomEvent('cart:error', {
            detail: { error: error instanceof Error ? error.message : 'Unknown error' },
            bubbles: true
          })

          element.dispatchEvent(errorEvent)
        }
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

      handleCartEmpty: (event: CartEmptyEvent) => {
        event.preventDefault()

        // Handle empty cart state
        // Could show empty cart message or close drawer
        // eslint-disable-next-line no-console
        console.log('Cart is now empty')
      },

      handleProductAdded: (event: ProductAddedEvent) => {
        cartUpdateHandler.handleProductAdded(event)
      },

      handleCartIconClick: (e: Event) => {
        e.preventDefault()
        cartDrawerState.open()
      },

      handleCloseClick: (e: Event) => {
        e.preventDefault()
        cartDrawerState.close()
      },

      handleOverlayClick: (e: Event) => {
        if (e.target === overlay) {
          cartDrawerState.close()
        }
      },

      handleEscapeKey: (e: KeyboardEvent) => {
        if (e.key === 'Escape' && element.classList.contains(CART_DRAWER_CLASSES.isOpen)) {
          cartDrawerState.close()
        }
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

      // Cart empty listener
      element.addEventListener('cart:empty', eventHandlers.handleCartEmpty as EventListener)
      cleanupFunctions.push(() => {
        element.removeEventListener('cart:empty', eventHandlers.handleCartEmpty as EventListener)
      })

      // Product added listener
      window.addEventListener('product:added', eventHandlers.handleProductAdded as EventListener)
      cleanupFunctions.push(() => {
        window.removeEventListener('product:added', eventHandlers.handleProductAdded as EventListener)
      })

      // Cart toggles
      cartToggles.forEach((cartToggle) => {
        cartToggle.addEventListener('click', eventHandlers.handleCartIconClick)
        cleanupFunctions.push(() => {
          cartToggle.removeEventListener('click', eventHandlers.handleCartIconClick)
        })
      })

      // Close buttons
      closeButtons.forEach((closeButton) => {
        closeButton.addEventListener('click', eventHandlers.handleCloseClick)
        cleanupFunctions.push(() => {
          closeButton.removeEventListener('click', eventHandlers.handleCloseClick)
        })
      })

      // Remove buttons (delegated event handling)
      element.addEventListener('click', (e: Event) => {
        const target = e.target as HTMLElement
        const removeButton = target.closest<HTMLElement>(CART_DRAWER_SELECTORS.CART_ITEM_REMOVE)

        if (removeButton) {
          eventHandlers.handleRemoveButtonClick(removeButton, e)
        }
      })

      // Overlay
      if (overlay) {
        overlay.addEventListener('click', eventHandlers.handleOverlayClick)
        cleanupFunctions.push(() => {
          overlay.removeEventListener('click', eventHandlers.handleOverlayClick)
        })
      }

      // Escape key
      document.addEventListener('keydown', eventHandlers.handleEscapeKey)
      cleanupFunctions.push(() => {
        document.removeEventListener('keydown', eventHandlers.handleEscapeKey)
      })
    }

    // Initialize
    setupEventListeners()

    // Store cleanup functions
    ;(element as CartDrawerElement)._cartDrawerCleanup = cleanupFunctions
  },

  onDisconnected(element) {
    const cleanup = (element as CartDrawerElement)._cartDrawerCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as CartDrawerElement)._cartDrawerCleanup
    }

    // Cleanup state
    document.body.classList.remove(CART_DRAWER_CLASSES.bodyLocked)
    document.querySelector<HTMLElement>(CART_DRAWER_SELECTORS.OVERLAY)?.classList.remove('is-active')
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'cart-drawer': typeof CartDrawer
  }
}
