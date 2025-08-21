import { buildComponent } from '#components/base'
import './search-nav.css'
import {
  SEARCH_NAV_CLASSNAMES,
  SEARCH_NAV_DEFAULTS,
  SEARCH_NAV_EVENTS,
  SEARCH_NAV_SELECTORS,
  addKeyboardFocus,
  addToRecentlyViewed,
  clearKeyboardFocus,
  clearRecentlyViewedProducts,
  fetchPredictiveSearch,
  getFocusableElements,
  getRecentlyViewedProducts,
  handleClickOutsideSearchNav,
  renderProducts,
  renderRecentlyViewed,
  renderSuggestions,
  setAllResultsVisibility,
  setEmptyState,
  setLoadingState,
  setResetButtonVisibility,
  trapFocus
} from './search-nav.utils'

import { debounce } from 'lodash'

/**
 * Enhanced Predictive Search Nav Component
 * - Handles overlay open/close with smooth animations
 * - Fetches Shopify predictive search with multiple resource types
 * - Renders suggestions, products, and recently viewed items
 * - Advanced keyboard navigation (arrow keys, escape, tab)
 * - Recently viewed products functionality
 * - Reset and clear functionality
 * - Integrates with header search triggers via custom events
 */
export const SearchNav = buildComponent({
  name: 'section-search-nav',
  onConnected(element) {
    setupSearchNav(element)
  },

  onDisconnected(element) {
    const cleanup = (element as SearchNavElement)._searchNavCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      ;(element as SearchNavElement)._searchNavCleanup = undefined
    }
  }
})

// Custom element interface
interface SearchNavElement extends HTMLElement {
  _searchNavCleanup?: Array<() => void>
  _currentFocusIndex?: number
  _isKeyboardNavigation?: boolean
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'section-search-nav': typeof SearchNav
  }
}

function setupSearchNav(element: HTMLElement) {
  const input = element.querySelector<HTMLInputElement>(SEARCH_NAV_SELECTORS.input)
  const closeBtn = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.closeBtn)
  const form = element.querySelector<HTMLFormElement>(SEARCH_NAV_SELECTORS.form)
  const suggestions = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.suggestions)
  const products = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.products)
  const loading = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.loading)
  const empty = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.empty)
  const allResultsBtn = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.allResults)
  const recentlyViewed = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.recentlyViewed)
  const recentlyViewedTitle = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.recentlyViewedTitle)
  const recentlyViewedItems = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.recentlyViewedItems)
  const resetButton = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.resetButton)
  const suggestionsDefault = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.suggestionsDefault)
  const productsDefault = element.querySelector<HTMLElement>(SEARCH_NAV_SELECTORS.productsDefault)

  const cleanupFunctions: Array<() => void> = []
  let activeFetch: AbortController | null = null

  // Helper functions
  function showOverlay() {
    element.classList.remove(SEARCH_NAV_CLASSNAMES.isClosed)
    element.classList.add(SEARCH_NAV_CLASSNAMES.isOpen)
    element.setAttribute('aria-hidden', 'false')
    element.focus()
    input?.focus()

    // Load recently viewed products
    loadRecentlyViewed()

    element.dispatchEvent(new CustomEvent(SEARCH_NAV_EVENTS.OPEN))
  }

  function hideOverlay() {
    element.classList.add(SEARCH_NAV_CLASSNAMES.isClosed)
    element.classList.remove(SEARCH_NAV_CLASSNAMES.isOpen, SEARCH_NAV_CLASSNAMES.expanded)
    element.setAttribute('aria-hidden', 'true')
    document.body.classList.remove('tw-overflow-hidden')

    if (input) {
      input.value = ''
    }
    if (resetButton) {
      setResetButtonVisibility(resetButton, false)
    }

    clearResults()
    if (element) clearKeyboardFocus(element)

    // Cancel any active fetch
    if (activeFetch) {
      activeFetch.abort()
      activeFetch = null
    }

    element.dispatchEvent(new CustomEvent(SEARCH_NAV_EVENTS.CLOSE))
  }

  function clearResults() {
    if (suggestions) suggestions.innerHTML = ''
    if (products) products.innerHTML = ''
    if (suggestionsDefault) suggestionsDefault.classList.add(SEARCH_NAV_CLASSNAMES.isOpen)
    if (productsDefault) productsDefault.classList.add(SEARCH_NAV_CLASSNAMES.isOpen)
    if (loading && empty) {
      setLoadingState(loading, empty, false)
      setEmptyState(empty, false)
    }
    if (allResultsBtn) {
      setAllResultsVisibility(allResultsBtn, false)
    }
  }

  function loadRecentlyViewed() {
    if (!recentlyViewed || !recentlyViewedItems) return

    const recentProducts = getRecentlyViewedProducts()

    if (recentProducts.length > 0) {
      renderRecentlyViewed(recentlyViewedItems, recentProducts)
      recentlyViewed.classList.remove('tw-hidden')
    } else {
      recentlyViewed.classList.add('tw-hidden')
    }
  }

  function expandSearch() {
    element.classList.add(SEARCH_NAV_CLASSNAMES.expanded)
  }

  function resetSearch() {
    if (input) {
      input.value = ''
      input.focus()
    }
    clearResults()
    if (resetButton) {
      setResetButtonVisibility(resetButton, false)
    }
    loadRecentlyViewed()
  }

  // Event handlers
  const handleSearchTrigger = (e: CustomEvent) => {
    e.preventDefault()
    showOverlay()
  }

  document.addEventListener('header:search-trigger', handleSearchTrigger as EventListener)
  cleanupFunctions.push(() =>
    document.removeEventListener('header:search-trigger', handleSearchTrigger as EventListener)
  )

  const handleSearchClose = () => {
    hideOverlay()
  }

  document.addEventListener('search-nav:close', handleSearchClose)
  cleanupFunctions.push(() => document.removeEventListener('search-nav:close', handleSearchClose))

  if (closeBtn) {
    const handleClose = () => hideOverlay()

    closeBtn.addEventListener('click', handleClose)
    cleanupFunctions.push(() => closeBtn.removeEventListener('click', handleClose))
  }

  if (resetButton) {
    const handleReset = () => resetSearch()

    resetButton.addEventListener('click', handleReset)
    cleanupFunctions.push(() => resetButton.removeEventListener('click', handleReset))
  }

  // Keyboard navigation
  const handleKeydown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'Escape':
        hideOverlay()
        break

      case 'Tab':
        trapFocus(element, e)
        break

      case 'ArrowDown':
      case 'ArrowUp':
        if (SEARCH_NAV_DEFAULTS.keyboardNavigation) {
          e.preventDefault()
          handleArrowNavigation(e.key === 'ArrowDown' ? 1 : -1)
        }
        break

      case 'Enter':
        handleEnterKey(e)
        break
    }
  }

  function handleArrowNavigation(direction: number) {
    const searchNavElement = element as SearchNavElement
    const focusableElements = getFocusableElements(element)

    if (focusableElements.length === 0) return

    searchNavElement._isKeyboardNavigation = true
    searchNavElement._currentFocusIndex = searchNavElement._currentFocusIndex ?? -1

    // Find current focused element
    const currentIndex = focusableElements.findIndex((el) => el === document.activeElement)
    let newIndex = currentIndex + direction

    // Wrap around
    if (newIndex < 0) newIndex = focusableElements.length - 1
    if (newIndex >= focusableElements.length) newIndex = 0

    // Clear previous focus
    if (element) clearKeyboardFocus(element)

    // Set new focus
    const targetElement = focusableElements[newIndex]

    if (targetElement) {
      targetElement.focus()
      addKeyboardFocus(targetElement)
      searchNavElement._currentFocusIndex = newIndex
    }
  }

  function handleEnterKey(e: KeyboardEvent) {
    const target = e.target as HTMLElement

    // If focus is on a link, let it navigate naturally
    if (target.tagName === 'A' || target.closest('a')) {
      return
    }

    // If focus is on input, perform search
    if (target.tagName === 'INPUT') {
      e.preventDefault()
      if (form) {
        form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
      }
    }
  }

  element.addEventListener('keydown', handleKeydown)
  cleanupFunctions.push(() => element.removeEventListener('keydown', handleKeydown))

  // Mouse interaction to clear keyboard focus
  element.addEventListener('mousedown', () => {
    const searchNavElement = element as SearchNavElement

    searchNavElement._isKeyboardNavigation = false
    if (element) clearKeyboardFocus(element)
  })

  const handleOutsideClick = (e: Event) => {
    if (e.target === element) hideOverlay()
  }

  element.addEventListener('click', handleOutsideClick)
  cleanupFunctions.push(() => element.removeEventListener('click', handleOutsideClick))

  if (form) {
    const handleSubmit = (e: Event) => {
      e.preventDefault()
      if (input?.value.trim()) {
        window.location.href = `/search?q=${encodeURIComponent(input.value.trim())}`
      }
    }

    form.addEventListener('submit', handleSubmit)
    cleanupFunctions.push(() => form.removeEventListener('submit', handleSubmit))
  }

  if (input) {
    const handleInput = async () => {
      const query = input.value.trim()

      // Show/hide reset button
      if (resetButton) {
        setResetButtonVisibility(resetButton, query.length > 0)
      }

      clearResults()
      if (!query) {
        loadRecentlyViewed()

        return
      }

      if (suggestionsDefault) suggestionsDefault.classList.remove(SEARCH_NAV_CLASSNAMES.isOpen)
      if (productsDefault) productsDefault.classList.remove(SEARCH_NAV_CLASSNAMES.isOpen)

      // Cancel previous fetch
      if (activeFetch) {
        activeFetch.abort()
      }

      activeFetch = new AbortController()

      if (loading && empty) {
        setLoadingState(loading, empty, true)
      }

      try {
        const data = await fetchPredictiveSearch(query)

        if (loading && empty) {
          setLoadingState(loading, empty, false)
        }

        const productResults = data.resources?.results?.products || []
        const queries = data.resources?.results?.queries || []

        // Hide recently viewed when search is performed
        if (recentlyViewed) {
          recentlyViewed.classList.add('tw-hidden')
        }

        if (queries.length > 0 && suggestions) {
          renderSuggestions(suggestions, queries)
        }

        if (productResults.length > 0 && products) {
          renderProducts(products, productResults)

          // Add products to recently viewed
          productResults.forEach(addToRecentlyViewed)
        }

        // Show/hide all results button based on results
        if (allResultsBtn) {
          const hasResults = queries.length > 0 || productResults.length > 0

          setAllResultsVisibility(allResultsBtn, hasResults)
        }

        if (empty) {
          const hasAnyResults = queries.length > 0 || productResults.length > 0

          setEmptyState(empty, !hasAnyResults)
        }

        // Expand search when results are shown
        if (productResults.length > 0 || queries.length > 0) {
          expandSearch()
        }
      } catch (error) {
        if (loading && empty) {
          setLoadingState(loading, empty, false)
          setEmptyState(empty, true)
        }
      } finally {
        activeFetch = null
      }
    }

    input.addEventListener('input', debounce(handleInput, SEARCH_NAV_DEFAULTS.debounceDelay))
    cleanupFunctions.push(() => input.removeEventListener('input', handleInput))
  }

  if (allResultsBtn) {
    const handleAllResults = (e: Event) => {
      e.preventDefault()
      const keyword = input?.value.trim()

      if (keyword) {
        window.location.href = `/search?q=${encodeURIComponent(keyword)}`
      } else {
        window.location.href = '/search'
      }
    }

    allResultsBtn.addEventListener('click', handleAllResults)
    cleanupFunctions.push(() => allResultsBtn.removeEventListener('click', handleAllResults))
  }

  // Handle recently viewed clear
  if (recentlyViewedTitle) {
    const handleClearRecentlyViewed = (e: Event) => {
      e.preventDefault()
      clearRecentlyViewedProducts()
      loadRecentlyViewed()
    }

    recentlyViewedTitle.addEventListener('click', handleClearRecentlyViewed)
    cleanupFunctions.push(() => recentlyViewedTitle.removeEventListener('click', handleClearRecentlyViewed))
  }

  cleanupFunctions.push(handleClickOutsideSearchNav(element, hideOverlay))

  // Store cleanup functions
  ;(element as SearchNavElement)._searchNavCleanup = cleanupFunctions
}

export { setupSearchNav }
