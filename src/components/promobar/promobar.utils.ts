/**
 * Promobar Component Utilities
 *
 * Constants, selectors, and helper functions for the promobar component
 */

/**
 * DOM selectors for promobar component elements
 */
export const PROMOBAR_SELECTORS = {
  swiper: '[data-carousel]',
  prevButton: '[data-carousel-button-prev]',
  nextButton: '[data-carousel-button-next]'
} as const

/**
 * Default configuration values for promobar
 */
export const PROMOBAR_DEFAULTS = {
  autoplaySpeed: 3000,
  minAutoplaySpeed: 1000,
  maxAutoplaySpeed: 9000
} as const
