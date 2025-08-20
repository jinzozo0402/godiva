import { buildComponent } from '#components/base'
import { NAVIGATION_CLASSES, NAVIGATION_SELECTORS } from './navigation.utils'

/**
 * Navigation component - unified desktop and mobile navigation
 *
 * Features:
 * - Multi-level mobile menu navigation
 * - Desktop hover/click navigation
 * - Clean state management
 * - Proper cleanup on disconnect
 */
export const Navigation = buildComponent({
  name: 'section-navigation',

  onConnected(element) {
    setupNavigation(element)
  },

  onDisconnected(element) {
    const cleanup = (element as NavigationElement)._navCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as NavigationElement)._navCleanup
    }
  }
})

// Custom element interface
interface NavigationElement extends HTMLElement {
  _navCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'section-navigation': typeof Navigation
  }
}

function setupNavigation(element: HTMLElement) {
  const backButtons = element.querySelectorAll<HTMLElement>(NAVIGATION_SELECTORS.menuBack)
  const dropdownToggles = element.querySelectorAll<HTMLElement>(NAVIGATION_SELECTORS.dropdownToggle)

  if (!backButtons.length && !dropdownToggles.length) return

  const cleanupFunctions: Array<() => void> = []

  // Remove page-load class after a short delay to allow normal hover behavior
  setTimeout(() => {
    element.classList.remove('navigation--page-load')
  }, 1000)

  // Reset navigation state on page load to prevent unwanted submenu display
  resetNavigation(element)

  // Setup mobile navigation
  if (window.innerWidth < 1280) {
    backButtons.forEach((button) => {
      const handleBackClick = () => handleMobileMenuClick(button, 'close')

      button.addEventListener('click', handleBackClick)
      cleanupFunctions.push(() => button.removeEventListener('click', handleBackClick))
    })

    dropdownToggles.forEach((button) => {
      const handleDropdownClick = () => handleMobileMenuClick(button, 'open')

      button.addEventListener('click', handleDropdownClick)
      cleanupFunctions.push(() => button.removeEventListener('click', handleDropdownClick))
    })
  } else {
    // Setup desktop navigation (click)
    dropdownToggles.forEach((button) => {
      const handleDesktopClick = () => handleDesktopMenuClick(element, button)

      button.addEventListener('click', handleDesktopClick)
      cleanupFunctions.push(() => button.removeEventListener('click', handleDesktopClick))
    })

    // Setup desktop navigation (hover)
    const navItems = element.querySelectorAll<HTMLElement>(NAVIGATION_SELECTORS.navItem)

    navItems.forEach((item) => {
      const handleMouseEnter = () => {
        resetNavigation(element)
        item.classList.add(NAVIGATION_CLASSES.isOpen)
      }
      const handleMouseLeave = () => {
        item.classList.remove(NAVIGATION_CLASSES.isOpen)
      }

      const handleFocusIn = (e: FocusEvent) => {
        if (!(e.target instanceof Node)) return
        if (item.classList.contains(NAVIGATION_CLASSES.isOpen) && !item.contains(e.target)) {
          handleMouseLeave()
        }
      }

      item.addEventListener('mouseenter', handleMouseEnter)
      item.addEventListener('mouseleave', handleMouseLeave)

      // Focus (Tab key) events
      document.addEventListener('focusin', handleFocusIn)

      cleanupFunctions.push(() => {
        item.removeEventListener('mouseenter', handleMouseEnter)
        item.removeEventListener('mouseleave', handleMouseLeave)
        document.removeEventListener('focusin', handleFocusIn)
      })
    })

    // Additional safety: reset navigation on window focus to handle edge cases
    const handleWindowFocus = () => {
      // Small delay to ensure DOM is ready
      setTimeout(() => {
        resetNavigation(element)
      }, 100)
    }

    window.addEventListener('focus', handleWindowFocus)
    cleanupFunctions.push(() => window.removeEventListener('focus', handleWindowFocus))
  }

  // Setup outside click handler
  const handleOutsideClick = (event: Event) => handleOutsideClickHandler(event, element)

  document.addEventListener('click', handleOutsideClick)
  cleanupFunctions.push(() => document.removeEventListener('click', handleOutsideClick))
  ;(element as NavigationElement)._navCleanup = cleanupFunctions
}

function handleMobileMenuClick(button: HTMLElement, state: 'open' | 'close') {
  const navItem = button.closest<HTMLElement>(NAVIGATION_SELECTORS.navItem)

  if (navItem) {
    if (state === 'open') {
      navItem.classList.add(NAVIGATION_CLASSES.isOpen)
    } else {
      navItem.classList.remove(NAVIGATION_CLASSES.isOpen)
    }
  }
}

function handleDesktopMenuClick(navigationElement: HTMLElement, button: HTMLElement) {
  const navItem = button.closest<HTMLElement>(NAVIGATION_SELECTORS.navItem)

  if (!navItem) return

  const isOpen = navItem.classList.contains(NAVIGATION_CLASSES.isOpen)

  if (isOpen) {
    navItem.classList.remove(NAVIGATION_CLASSES.isOpen)
  } else {
    resetNavigation(navigationElement)
    navItem.classList.add(NAVIGATION_CLASSES.isOpen)
  }
}

function resetNavigation(navigationElement: HTMLElement) {
  const openNavItems = navigationElement.querySelectorAll<HTMLElement>(`.${NAVIGATION_CLASSES.isOpen}`)

  openNavItems.forEach((navItem) => {
    navItem.classList.remove(NAVIGATION_CLASSES.isOpen)
  })
}

function handleOutsideClickHandler(event: Event, navigationElement: HTMLElement) {
  if (window.innerWidth < 1280) return

  const target = event.target as HTMLElement

  if (!navigationElement.contains(target)) {
    const openNavItems = navigationElement.querySelectorAll<HTMLElement>(`.${NAVIGATION_CLASSES.isOpen}`)

    openNavItems.forEach((navItem) => {
      navItem.classList.remove(NAVIGATION_CLASSES.isOpen)
    })
  }
}

export { setupNavigation }
