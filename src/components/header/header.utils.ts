/**
 * Header Component Utilities
 *
 * Constants, selectors, and helper functions for the header component
 */

import { debounce } from 'lodash'

/**
 * DOM selectors for header component elements
 */
export const HEADER_SELECTORS = {
  menuToggle: '[data-menu-toggle]',
  searchTrigger: '[data-search-toggle]'
} as const

/**
 * Header CSS classes
 */
export const HEADER_CLASSES = {
  sticky: 'header--sticky',
  menuOpen: 'menu--open',
  isOpen: 'is-open',
  atTop: 'header--at-top'
} as const

/**
 * Default configuration values for header
 */
export const HEADER_DEFAULTS = {
  debounceDelay: 16,
  scrollThreshold: 10 // Threshold to determine if scrolled from top
} as const

/**
 * Header events
 */
export const HEADER_EVENTS = {
  MENU_OPEN: 'header:menu-open',
  MENU_CLOSE: 'header:menu-close'
} as const

/**
 * Get header height
 */
export function getHeaderHeight(): number {
  const promoBarEl = document.querySelector('section-promobar.promobar-section')

  let headerHeight = 64

  if (window.innerWidth >= 1280) {
    headerHeight = 80
  }

  if (promoBarEl) {
    const promoBarHeight = promoBarEl.getBoundingClientRect().height || 0

    if (window.scrollY < promoBarHeight) {
      if (window.innerWidth < 1280) {
        return promoBarHeight + 64
      } else {
        return promoBarHeight + 80
      }
    }
  }

  // If scrolled past promobar, only use header height
  return headerHeight
}

/**
 * Setup sticky header behavior with top-of-page detection
 */
export function setupStickyBehavior(element: HTMLElement, isSticky: boolean = false): () => void {
  const headerEl = element.closest<HTMLElement>('header.section-header')

  if (!headerEl) return () => {}

  // Setup scroll detection for top of page
  const handleScroll = debounce(() => {
    const currentScrollY = window.scrollY

    if (currentScrollY <= HEADER_DEFAULTS.scrollThreshold) {
      headerEl.classList.add(HEADER_CLASSES.atTop)
    } else {
      headerEl.classList.remove(HEADER_CLASSES.atTop)
    }
  }, HEADER_DEFAULTS.debounceDelay)

  // Initial check
  handleScroll()

  window.addEventListener('scroll', handleScroll, { passive: true })

  if (isSticky) {
    // Sticky mode: always sticky, but with at-top detection
    headerEl.classList.add(HEADER_CLASSES.sticky)

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  } else {
    // Non-sticky mode: hide/show based on scroll direction
    let lastScrollTop = window.scrollY
    const handleStickyScroll = debounce(() => {
      const currentScrollTop = window.scrollY

      if (currentScrollTop > lastScrollTop) {
        headerEl.classList.remove(HEADER_CLASSES.sticky)
      } else if (currentScrollTop < lastScrollTop) {
        headerEl.classList.add(HEADER_CLASSES.sticky)
      }

      lastScrollTop = currentScrollTop
    }, HEADER_DEFAULTS.debounceDelay)

    window.addEventListener('scroll', handleStickyScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('scroll', handleStickyScroll)
    }
  }
}

/**
 * Setup mobile menu toggle
 */
export function setupMenuToggle(element: HTMLElement): () => void {
  const menuToggle = element.querySelector<HTMLElement>(HEADER_SELECTORS.menuToggle)

  if (!menuToggle) return () => {}

  const handleMenuToggle = () => {
    const isOpen = menuToggle.classList.contains(HEADER_CLASSES.isOpen)

    if (isOpen) {
      menuToggle.classList.remove(HEADER_CLASSES.isOpen)
      menuToggle.setAttribute('aria-expanded', 'false')
      element.dispatchEvent(new CustomEvent(HEADER_EVENTS.MENU_CLOSE))
      document.body.classList.remove(HEADER_CLASSES.menuOpen)
    } else {
      menuToggle.classList.add(HEADER_CLASSES.isOpen)
      menuToggle.setAttribute('aria-expanded', 'true')
      element.dispatchEvent(new CustomEvent(HEADER_EVENTS.MENU_OPEN))
      document.body.classList.add(HEADER_CLASSES.menuOpen)
    }
  }

  menuToggle.addEventListener('click', handleMenuToggle)

  return () => {
    menuToggle.removeEventListener('click', handleMenuToggle)
  }
}

/**
 * Setup search triggers and emit events for search nav
 */
export function setupSearchTriggers(element: HTMLElement): () => void {
  const searchTriggers = element.querySelectorAll<HTMLElement>(HEADER_SELECTORS.searchTrigger)

  if (!searchTriggers.length) return () => {}

  const cleanupFunctions: Array<() => void> = []
  let isSearchOpen = false

  // Listen for search nav events to track state
  const handleSearchNavOpen = () => {
    isSearchOpen = true
  }

  const handleSearchNavClose = () => {
    isSearchOpen = false
  }

  document.addEventListener('search-nav:open', handleSearchNavOpen as EventListener)
  document.addEventListener('search-nav:close', handleSearchNavClose as EventListener)

  searchTriggers.forEach((trigger) => {
    const handleSearchTrigger = (e: Event) => {
      e.preventDefault()

      if (isSearchOpen) {
        // If search is open, close it
        window.dispatchEvent(new CustomEvent('search-nav:close'))
        stateBodyScroll(false)
      } else {
        // If search is closed, open it
        element.dispatchEvent(
          new CustomEvent('header:search-trigger', {
            bubbles: true,
            detail: { trigger }
          })
        )
        stateBodyScroll(true)
      }
    }

    trigger.addEventListener('click', handleSearchTrigger)
    cleanupFunctions.push(() => trigger.removeEventListener('click', handleSearchTrigger))
  })

  return () => {
    cleanupFunctions.forEach((fn) => fn())
    document.removeEventListener('search-nav:open', handleSearchNavOpen)
    document.removeEventListener('search-nav:close', handleSearchNavClose)
  }
}

/**
 * Handle click outside to close menus
 */
export function handleClickOutside(element: HTMLElement, callback: () => void): () => void {
  const handleClick = (event: Event) => {
    if (!element.contains(event.target as Node)) {
      callback()
    }
  }

  document.addEventListener('pointerdown', handleClick)

  return () => {
    document.removeEventListener('pointerdown', handleClick)
  }
}

/**
 * Handle escape key to close menus
 */
export function handleEscapeKey(callback: () => void): () => void {
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      callback()
    }
  }

  document.addEventListener('keydown', handleKeyDown)

  return () => {
    document.removeEventListener('keydown', handleKeyDown)
  }
}

export function stateBodyScroll(state: boolean) {
  if (state) {
    document.body.classList.add('tw-overflow-hidden')
  } else {
    document.body.classList.remove('tw-overflow-hidden')
  }
}
