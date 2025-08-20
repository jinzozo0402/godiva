import { buildComponent } from '#components/base'

import './header.css'
import {
  getHeaderHeight,
  handleClickOutside,
  handleEscapeKey,
  HEADER_CLASSES,
  HEADER_SELECTORS,
  setupMenuToggle,
  setupSearchTriggers,
  setupStickyBehavior
} from './header.utils'

/**
 * Header component - main site header with sticky behavior and menu toggle
 *
 * Features:
 * - Sticky header behavior on scroll (configurable)
 * - Non-sticky mode: header hides on scroll down, shows on scroll up
 * - Top-of-page detection with transparent background
 * - Mobile menu toggle functionality
 * - Click outside and escape key handling
 * - Clean state management
 * - Proper cleanup on disconnect
 */
export const Header = buildComponent({
  name: 'section-header',

  onConnected(element) {
    setupHeader(element)
  },

  onDisconnected(element) {
    const cleanup = (element as HeaderElement)._headerCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as HeaderElement)._headerCleanup
    }
  }
})

// Custom element interface
interface HeaderElement extends HTMLElement {
  _headerCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'section-header': typeof Header
  }
}

function setupHeader(element: HTMLElement) {
  // Get sticky setting from props or data attribute
  const isSticky = element.hasAttribute('data-sticky') || element.classList.contains(HEADER_CLASSES.sticky) || false

  const handleResizeOrScroll = () => {
    const headerHeight = getHeaderHeight()

    document.documentElement.style.setProperty('--header-height', `${headerHeight}px`)
  }

  handleResizeOrScroll()

  window.addEventListener('resize', handleResizeOrScroll)
  window.addEventListener('scroll', handleResizeOrScroll)

  const cleanupFunctions: Array<() => void> = []

  // Setup sticky behavior based on setting (includes at-top detection)
  const stickyCleanup = setupStickyBehavior(element, isSticky)

  cleanupFunctions.push(stickyCleanup)

  // Setup mobile menu toggle
  const menuToggleCleanup = setupMenuToggle(element)

  cleanupFunctions.push(menuToggleCleanup)

  // Setup search triggers
  const searchTriggersCleanup = setupSearchTriggers(element)

  cleanupFunctions.push(searchTriggersCleanup)

  // Setup click outside and escape key for menu
  const menuToggle = element.querySelector<HTMLElement>(HEADER_SELECTORS.menuToggle)

  if (menuToggle) {
    const clickOutsideCleanup = handleClickOutside(element, () => {
      if (menuToggle.classList.contains(HEADER_CLASSES.isOpen)) {
        menuToggle.classList.remove(HEADER_CLASSES.isOpen)
        menuToggle.setAttribute('aria-expanded', 'false')
        document.body.classList.remove(HEADER_CLASSES.menuOpen)
        element.dispatchEvent(new CustomEvent('menu:close'))
      }
    })

    cleanupFunctions.push(clickOutsideCleanup)

    const escapeKeyCleanup = handleEscapeKey(() => {
      if (menuToggle.classList.contains(HEADER_CLASSES.isOpen)) {
        menuToggle.classList.remove(HEADER_CLASSES.isOpen)
        menuToggle.setAttribute('aria-expanded', 'false')
        document.body.classList.remove(HEADER_CLASSES.menuOpen)
        element.dispatchEvent(new CustomEvent('menu:close'))
      }
    })

    cleanupFunctions.push(escapeKeyCleanup)
  }

  // Add cleanup for both events
  const resizeHandler = handleResizeOrScroll // or debouncedHandleResizeOrScroll if debounced
  const scrollHandler = handleResizeOrScroll // or debouncedHandleResizeOrScroll if debounced

  cleanupFunctions.push(() => window.removeEventListener('resize', resizeHandler))
  cleanupFunctions.push(() => window.removeEventListener('scroll', scrollHandler))
  ;(element as HeaderElement)._headerCleanup = cleanupFunctions
}

export { setupHeader }
