/* eslint-disable no-console */
/**
 * Card Isle Third-Party Integration Utility
 * Handles DOM compatibility and reinitialization for Card Isle widgets
 */

// Types for Card Isle integration
interface CardIsleWidget {
  initiate_card_isle_widget?: (reinit?: boolean) => void
}

declare global {
  interface Window extends CardIsleWidget {}
}

export interface CardIsleConfig {
  selectors: {
    hStack: string
    cartItems: string
    cartSummary: string
    productInfo: string
    lineItem: string
  }
  events: {
    updated: string
    refresh: string
  }
  debug: boolean
}

const DEFAULT_CONFIG: CardIsleConfig = {
  selectors: {
    hStack: '.h-stack',
    cartItems: '.cart-drawer__items',
    cartSummary: '.cart-recap',
    productInfo: '.product-info__block-group',
    lineItem: '.line-item'
  },
  events: {
    updated: 'cart:updated',
    refresh: 'cart:refresh'
  },
  debug: false
}

class CardIsleIntegration {
  private config: CardIsleConfig
  private observer: MutationObserver | null = null
  private isInitialized = false

  constructor(config?: Partial<CardIsleConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config }
  }

  /**
   * Create DOM compatibility elements for Card Isle script
   */
  private createCompatibilityElements(): void {
    try {
      // For cart page - ensure .h-stack exists in main cart
      const mainCart = document.querySelector('main-cart')

      if (mainCart) {
        const hStackElement = mainCart.querySelector('.main-cart__container')

        if (hStackElement && !hStackElement.classList.contains('h-stack')) {
          hStackElement.classList.add('h-stack')
        }

        // Ensure cart items container has proper class for Card Isle
        const cartItemsContainer = mainCart.querySelector('.main-cart__items')

        if (cartItemsContainer && !cartItemsContainer.classList.contains('cart-drawer__items')) {
          cartItemsContainer.classList.add('cart-drawer__items')
        }
      }

      // For cart drawer - ensure proper selectors exist
      const cartDrawer = document.querySelector('cart-drawer')

      if (cartDrawer) {
        const cartItems = cartDrawer.querySelector('.cart-drawer__items')

        if (cartItems && !cartItems.classList.contains('cart-drawer__items')) {
          cartItems.classList.add('cart-drawer__items')
        }

        const itemsContainer = cartDrawer.querySelector('[data-cart-items]')

        if (itemsContainer && !itemsContainer.classList.contains('cart-drawer__items')) {
          itemsContainer.classList.add('cart-drawer__items')
        }
      }

      // Ensure cart-recap class exists for cart summary
      const cartSummary = document.querySelector('.main-cart__summary')

      if (cartSummary && !cartSummary.classList.contains('cart-recap')) {
        cartSummary.classList.add('cart-recap')
      }

      // Ensure product-info__block-group exists for product pages
      const productInfo = document.querySelector('main-product')

      if (productInfo) {
        let blockGroup = productInfo.querySelector('.product-info__block-group')

        if (!blockGroup) {
          blockGroup = productInfo.querySelector('.main-product__content')
          if (blockGroup && !blockGroup.classList.contains('product-info__block-group')) {
            blockGroup.classList.add('product-info__block-group')
          }
        }
      }

      // Ensure all cart items have proper line-item class for Card Isle targeting
      const cartItems = document.querySelectorAll('.cart-item, .cart-drawer-item')

      cartItems.forEach((item) => {
        if (!item.classList.contains('line-item')) {
          item.classList.add('line-item')
        }
      })

      if (this.config.debug) {
        console.log('Card Isle: Compatibility elements created')
      }
    } catch (error) {
      console.warn('Card Isle compatibility error:', error)
    }
  }

  /**
   * Reinitialize Card Isle widgets
   */
  private reinitializeCardIsle(): void {
    try {
      if (typeof window.initiate_card_isle_widget === 'function') {
        setTimeout(() => {
          window.initiate_card_isle_widget?.(false)
          if (this.config.debug) {
            console.log('Card Isle: Widget reinitialized')
          }
        }, 100)
      }
    } catch (error) {
      console.warn('Card Isle reinitialization error:', error)
    }
  }

  /**
   * Handle cart updates and reinitialize
   */
  private handleCartUpdate = (): void => {
    this.createCompatibilityElements()
    this.reinitializeCardIsle()
  }

  /**
   * Setup mutation observer for dynamic content changes
   */
  private setupObserver(): void {
    if (this.observer) {
      this.observer.disconnect()
    }

    this.observer = new MutationObserver((mutations) => {
      let shouldRun = false

      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          const addedNodes = Array.from(mutation.addedNodes)
          const hasCartElements = addedNodes.some(
            (node) =>
              node.nodeType === 1 &&
              node instanceof Element &&
              (node.matches('main-cart, cart-drawer, .cart-drawer-item, .cart-item') ||
                node.querySelector?.('main-cart, cart-drawer, .cart-drawer-item, .cart-item'))
          )

          if (hasCartElements) {
            shouldRun = true
          }
        }
      })

      if (shouldRun) {
        setTimeout(this.handleCartUpdate, 100)
      }
    })

    if (document.body) {
      this.observer.observe(document.body, {
        childList: true,
        subtree: true
      })
    }
  }

  /**
   * Initialize Card Isle integration
   */
  public init(): void {
    if (this.isInitialized) {
      return
    }

    // Initial setup
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => this.createCompatibilityElements())
    } else {
      this.createCompatibilityElements()
    }

    // Delayed initialization for dynamic content
    setTimeout(() => this.createCompatibilityElements(), 500)

    // Event listeners for cart updates
    document.addEventListener(this.config.events.updated, this.handleCartUpdate)
    document.addEventListener(this.config.events.refresh, this.handleCartUpdate)

    // Setup mutation observer
    this.setupObserver()

    this.isInitialized = true

    if (this.config.debug) {
      console.log('Card Isle integration initialized')
    }
  }

  /**
   * Destroy Card Isle integration
   */
  public destroy(): void {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
    }

    document.removeEventListener(this.config.events.updated, this.handleCartUpdate)
    document.removeEventListener(this.config.events.refresh, this.handleCartUpdate)

    this.isInitialized = false

    if (this.config.debug) {
      console.log('Card Isle integration destroyed')
    }
  }

  /**
   * Debug: Check if required DOM elements exist
   */
  public debug(): void {
    const elementsToCheck = [
      '.h-stack',
      '.cart-drawer__items',
      '.cart-recap',
      '.product-info__block-group',
      'main-cart',
      'cart-drawer',
      '.line-item[data-id]'
    ]

    console.group('Card Isle DOM Elements Debug')
    elementsToCheck.forEach((selector) => {
      const elements = document.querySelectorAll(selector)

      console.log(`${selector}: ${elements.length} found`, elements.length > 0 ? elements : 'Not found')
    })
    console.groupEnd()
  }

  /**
   * Manually trigger reinitialization
   */
  public reinit(): void {
    this.handleCartUpdate()
  }
}

// Create singleton instance
export const cardIsle = new CardIsleIntegration()

// Expose to global scope for debugging
if (typeof window !== 'undefined') {
  ;(window as typeof window & { cardIsle: CardIsleIntegration }).cardIsle = cardIsle
}
