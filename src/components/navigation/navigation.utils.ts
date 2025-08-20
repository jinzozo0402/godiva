/**
 * Navigation Component Utilities
 *
 * Constants, selectors, and helper functions for the navigation component
 */

/**
 * DOM selectors for navigation component elements
 */
export const NAVIGATION_SELECTORS = {
  menuBack: '[data-menu-back]',
  dropdownToggle: '[data-dropdown-toggle]',
  navItem: '[data-nav-item]'
} as const

/**
 * Navigation CSS classes
 */

export const NAVIGATION_CLASSES = {
  isOpen: 'is-open'
} as const
