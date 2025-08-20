import {
  fetchCartSection,
  hideCartLoading,
  removeCartItem,
  showCartLoading,
  updateCart,
  updateCartDisplay
} from '#libs/cart'

// Constants
export const CART_DRAWER_SELECTORS = {
  CART_TOGGLE: '[data-cart-toggle]',
  CLOSE_BUTTON: '[data-cart-close]',
  OVERLAY: '[data-cart-overlay]',
  CART_ITEMS_CONTAINER: '[data-cart-items]',
  CART_COUNT: '[data-cart-count]',
  CART_TOTAL: '[data-cart-total]',
  CART_ITEM_REMOVE: '[data-cart-remove]'
} as const

export const CART_DRAWER_CLASSES = {
  isOpen: 'is-open',
  bodyLocked: 'cart-drawer-open'
} as const

// Fetch cart drawer section only (optimized)
export async function fetchCartDrawerSection(sectionId: string): Promise<string> {
  return fetchCartSection(sectionId)
}

// Update cart display from cart drawer section only (optimized)
export function updateCartDrawerDisplay(element: HTMLElement, cartDrawerHtml: string): void {
  updateCartDisplay(element, cartDrawerHtml, 'cart-drawer', '.cart-drawer-item', CART_DRAWER_SELECTORS.CART_COUNT)
}

// Re-export shared functions with cart-drawer specific parameters
export function showCartDrawerLoading(element: HTMLElement): void {
  showCartLoading(element, 'is-updating')
}

export function hideCartDrawerLoading(element: HTMLElement): void {
  hideCartLoading(element, 'is-updating')
}

// Re-export shared functions
export { removeCartItem, updateCart }
