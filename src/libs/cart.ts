// Shared cart library for common functionality

// Types
export interface CartUpdateRequest {
  updates: Record<string, number>
}

export interface CartResponse {
  [key: string]: unknown
}

// Error handling
export class CartError extends Error {
  constructor(
    message: string,
    public originalError?: unknown
  ) {
    super(message)
    this.name = 'CartError'
  }
}

// HTTP utilities
const httpClient = {
  async post<T>(url: string, data: unknown): Promise<T> {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      throw new CartError(`HTTP error! Status: ${response.status}`)
    }

    return response.json()
  },

  async get(url: string): Promise<string> {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'text/html',
        'Cache-Control': 'no-cache'
      }
    })

    if (!response.ok) {
      throw new CartError(`HTTP error! Status: ${response.status}`)
    }

    const html = await response.text()

    if (!html || html.trim().length === 0) {
      throw new CartError('Empty response received')
    }

    return html
  }
}

// DOM utilities
export const domUtils = {
  // Improved DOM parsing with error handling
  parseHTML(html: string): Document {
    const parser = new DOMParser()
    const doc = parser.parseFromString(html, 'text/html')

    // Check for parsing errors
    const parserError = doc.querySelector('parsererror')

    if (parserError) {
      throw new CartError('Failed to parse HTML response')
    }

    return doc
  },

  // Update cart count elements across the entire page
  updateCartCount(cartCount: string, selector: string): void {
    const newCartCounts = document.querySelectorAll<HTMLElement>(selector)

    if (newCartCounts.length > 0) {
      newCartCounts.forEach((cartCountElement) => {
        cartCountElement.innerHTML = cartCount
      })
    }
  }
}

// Cart API functions
export async function updateCart(itemKey: string, quantity: number): Promise<CartResponse> {
  try {
    const request: CartUpdateRequest = {
      updates: { [itemKey]: quantity }
    }

    return await httpClient.post<CartResponse>('/cart/update.js', request)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to update cart:', error)
    throw new CartError('Failed to update cart', error)
  }
}

// Remove cart item
export async function removeCartItem(itemKey: string): Promise<CartResponse> {
  try {
    const request: CartUpdateRequest = {
      updates: { [itemKey]: 0 } // Set quantity to 0 to remove item
    }

    return await httpClient.post<CartResponse>('/cart/update.js', request)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to remove cart item:', error)
    throw new CartError('Failed to remove cart item', error)
  }
}

// Fetch cart section only (optimized)
export async function fetchCartSection(sectionId: string): Promise<string> {
  try {
    return await httpClient.get(`${window.location.pathname}?section_id=${sectionId}`)
  } catch (error) {
    throw new CartError(`Failed to fetch cart section: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

// Update cart display from section only (optimized)
export function updateCartDisplay(
  element: HTMLElement,
  cartSectionHtml: string,
  elementSelector: string,
  cartItemSelector: string,
  cartCountSelector: string
): void {
  try {
    const cartDoc = domUtils.parseHTML(cartSectionHtml)

    const cartElement = cartDoc.querySelector(elementSelector)

    if (cartElement) {
      const itemCount = cartElement.getAttribute('data-cart-count')

      if (itemCount) {
        domUtils.updateCartCount(itemCount, cartCountSelector)
      }

      element.innerHTML = cartElement.innerHTML
      reinitializeCartItemComponents(element)
    }

    // Check if cart is empty and handle accordingly
    const cartItems = element.querySelectorAll(cartItemSelector)

    if (!cartItems || cartItems.length === 0) {
      // Cart is empty - trigger empty state
      const emptyCartEvent = new CustomEvent('cart:empty', {
        detail: { element },
        bubbles: true
      })

      element.dispatchEvent(emptyCartEvent)
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to update cart display:', error)
    throw new CartError('Failed to update cart display', error)
  }
}

// Reinitialize cart item components after DOM updates
export function reinitializeCartItemComponents(cartItemsContainer: Element): void {
  try {
    const reinitializeEvent = new CustomEvent('cart:reinitialize', {
      detail: { container: cartItemsContainer },
      bubbles: true
    })

    cartItemsContainer.dispatchEvent(reinitializeEvent)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to reinitialize cart item components:', error)
    throw new CartError('Failed to reinitialize cart item components', error)
  }
}

// Utility function to show loading state
export function showCartLoading(element: HTMLElement, loadingClass: string): void {
  element.classList.add(loadingClass)
}

// Utility function to hide loading state
export function hideCartLoading(element: HTMLElement, loadingClass: string): void {
  element.classList.remove(loadingClass)
}
