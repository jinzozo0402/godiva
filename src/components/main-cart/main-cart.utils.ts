import {
  fetchCartSection,
  hideCartLoading,
  removeCartItem,
  showCartLoading,
  updateCart,
  updateCartDisplay
} from '#libs/cart'

// Constants
export const MAIN_CART_SELECTORS = {
  CART_ITEM: '[data-cart-item]',
  CART_ITEM_REMOVE: '[data-cart-remove]',
  CART_COUNT: '[data-cart-count]'
} as const

export const MAIN_CART_CLASSES = {
  isUpdating: 'is-updating',
  isEmpty: 'is-empty',
  hasItems: 'has-items'
} as const

// Fetch main cart section only (optimized)
export async function fetchMainCartSection(sectionId: string): Promise<string> {
  return fetchCartSection(sectionId)
}

// Update main cart display from section only (optimized)
export function updateMainCartSectionDisplay(element: HTMLElement, cartSectionHtml: string): void {
  updateCartDisplay(
    element,
    cartSectionHtml,
    'main-cart',
    MAIN_CART_SELECTORS.CART_ITEM,
    MAIN_CART_SELECTORS.CART_COUNT
  )
}

// Update cart state classes based on cart content
export function updateCartStateClasses(element: HTMLElement, cartDoc: Document): void {
  const cartItems = cartDoc.querySelectorAll(MAIN_CART_SELECTORS.CART_ITEM)
  const isEmpty = !cartItems || cartItems.length === 0

  if (isEmpty) {
    element.classList.add(MAIN_CART_CLASSES.isEmpty)
    element.classList.remove(MAIN_CART_CLASSES.hasItems)
  } else {
    element.classList.remove(MAIN_CART_CLASSES.isEmpty)
    element.classList.add(MAIN_CART_CLASSES.hasItems)
  }
}

// Re-export shared functions with main-cart specific parameters
export function showMainCartLoading(element: HTMLElement): void {
  showCartLoading(element, MAIN_CART_CLASSES.isUpdating)
}

export function hideMainCartLoading(element: HTMLElement): void {
  hideCartLoading(element, MAIN_CART_CLASSES.isUpdating)
}

// Re-export shared functions
export { removeCartItem, updateCart }
