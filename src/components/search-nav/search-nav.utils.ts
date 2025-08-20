/**
 * Search Nav Component Constants & Types
 */

// Event names for custom events
export const SEARCH_NAV_EVENTS = {
  OPEN: 'search-nav:open',
  CLOSE: 'search-nav:close',
  SEARCH_PERFORMED: 'search-nav:search-performed'
} as const

// Default configuration
export const SEARCH_NAV_DEFAULTS = {
  debounceDelay: 300,
  minQueryLength: 2,
  maxResults: 3,
  keyboardNavigation: true
} as const

// DOM selectors for search nav component elements
export const SEARCH_NAV_SELECTORS = {
  overlay: '[data-search-nav-overlay]',
  input: '[data-search-nav-input]',
  closeBtn: '[data-search-nav-close]',
  form: '[data-search-nav-form]',
  suggestions: '[data-search-nav-suggestions]',
  products: '[data-search-nav-products]',
  loading: '[data-search-nav-loading]',
  empty: '[data-search-nav-empty]',
  allResults: '[data-search-nav-all-results]',
  recentlyViewed: '[data-search-nav-recently-viewed]',
  recentlyViewedTitle: '[data-search-nav-recently-viewed-title]',
  recentlyViewedItems: '[data-search-nav-recently-viewed-items]',
  resetButton: '[data-search-nav-reset]'
} as const

// Class names for search nav component elements
export const SEARCH_NAV_CLASSNAMES = {
  isOpen: 'is-open',
  isClosed: 'is-closed',
  keyboardFocus: 'keyboard-focus',
  expanded: 'search-nav--expanded'
}

// Shopify Predictive Search Response Types
export interface PredictiveSearchResponse {
  resources: {
    results: {
      products?: PredictiveSearchProduct[]
      queries?: PredictiveSearchQuery[]
    }
  }
}

export interface PredictiveSearchQuery {
  text: string
  styled_text: string
  url: string
}

export interface PredictiveSearchProduct {
  id: number
  title: string
  custom_title?: string
  url: string
  image?: string
  featured_image?: {
    url: string
  }
  images?: string[]
  price: string
  compare_at_price_max?: string
  available: boolean
  product_type?: string
  vendor?: string
}

export interface PredictiveSearchCollection {
  id: number
  title: string
  url: string
  image?: string
  products_count: number
}

export interface PredictiveSearchPage {
  id: number
  title: string
  url: string
  body?: string
}

export interface PredictiveSearchArticle {
  id: number
  title: string
  url: string
  image?: string
  published_at: string
}

// Recently viewed products interface
export interface RecentlyViewedProduct {
  id: number
  title: string
  url: string
  image: string
  price: string
  compare_at_price_max?: string
}

/**
 * Build Shopify predictive search URL with enhanced parameters
 */
export function buildSearchUrl(query: string, context: string = 'search-nav'): string {
  let params: URLSearchParams

  if (context === 'main-search-bar') {
    params = new URLSearchParams({
      q: query,
      'resources[type]': 'product,article,page',
      'resources[options][unavailable_products]': 'hide',
      'resources[options][fields]': 'title,body'
    })

    return `${window.Shopify?.routes?.root || ''}search/suggest.json?${params.toString()}`
  }

  params = new URLSearchParams({
    q: query,
    'resources[type]': 'product,query',
    'resources[options][unavailable_products]': 'hide',
    'resources[options][fields]': 'title,product_type,variants.title',
    'resources[limit_scope]': 'each'
  })

  return `${window.Shopify?.routes?.root || ''}search/suggest.json?${params.toString()}`
}

/**
 * Fetch predictive search results from Shopify
 */
export async function fetchPredictiveSearch(
  query: string,
  context: string = 'search-nav'
): Promise<PredictiveSearchResponse> {
  try {
    const url = buildSearchUrl(query, context)
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5s timeout

    const response = await fetch(url, {
      signal: controller.signal
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`Search request failed: ${response.status}`)
    }

    const data = await response.json()

    return data
  } catch (error) {
    // Return empty response on error
    return { resources: { results: {} } }
  }
}

/**
 * Get recently viewed products from localStorage
 */
export function getRecentlyViewedProducts(): RecentlyViewedProduct[] {
  try {
    const stored = localStorage.getItem('recently-viewed-products')

    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

/**
 * Add product to recently viewed
 */
export function addToRecentlyViewed(product: PredictiveSearchProduct): void {
  try {
    const recent = getRecentlyViewedProducts()
    const newProduct: RecentlyViewedProduct = {
      id: product.id,
      title: product.custom_title || product.title,
      url: product.url,
      image: product.image || product.featured_image?.url || '',
      price: product.price,
      compare_at_price_max: product.compare_at_price_max
    }

    // Remove if already exists
    const filtered = recent.filter((p) => p.id !== product.id)

    // Add to beginning and limit to 8 items
    const updated = [newProduct, ...filtered].slice(0, 8)

    localStorage.setItem('recently-viewed-products', JSON.stringify(updated))
  } catch (error) {
    // Failed to save recently viewed product
  }
}

/**
 * Clear recently viewed products
 */
export function clearRecentlyViewedProducts(): void {
  try {
    localStorage.removeItem('recently-viewed-products')
  } catch (error) {
    // Failed to clear recently viewed products
  }
}

/**
 * Render popular search suggestions with enhanced styling
 */
export function renderSuggestions(suggestions: HTMLElement, queries: PredictiveSearchQuery[]): void {
  if (!suggestions) return

  suggestions.innerHTML = queries.length
    ? queries
        .map(
          (q) => `
        <li role="listitem" class="search-nav__suggestion-item">
          <a href="${q.url}" 
             class="search-nav__suggestion-link text-subtitle2 tw-text-neutral-4"
             aria-label="Search for ${q.text}">
            ${q.styled_text || q.text}
          </a>
        </li>
      `
        )
        .join('')
    : '<li class="search-nav__suggestion-empty text-subtitle2 tw-text-neutral-4 tw-p-3" role="listitem">No suggestions available</li>'
}

/**
 * Unified product card HTML generator for search nav
 * Handles both PredictiveSearchProduct and RecentlyViewedProduct types
 */
export function generateProductCardHTML(
  product: PredictiveSearchProduct | RecentlyViewedProduct,
  options?: {
    enableHover?: boolean
    containerClass?: string
  }
): string {
  const { enableHover = false, containerClass = 'search-nav__product-item tw-flex tw-items-center tw-gap-4' } =
    options || {}

  const title = 'custom_title' in product ? product.custom_title || product.title : product.title
  const url = product.url
  const price = product.price
  const compareAtPrice = 'compare_at_price_max' in product ? product.compare_at_price_max : product.compare_at_price_max

  let mainImage: string
  let hoverImage: string | null = null

  if ('featured_image' in product) {
    mainImage = product.image || (product.featured_image && product.featured_image.url) || ''
    hoverImage = enableHover && product.images && product.images[1] ? product.images[1] : null
  } else {
    mainImage = product.image ?? ''
  }

  // Generate image HTML with conditional hover effect
  const imageHTML = `
    <div class="${enableHover ? 'tw-group tw-relative' : 'tw-relative'} tw-max-w-16">
      <a href="${url}" class="tw-block tw-relative tw-overflow-hidden tw-bg-secondary-product-gradient${enableHover ? ' tw-rounded-md' : ''}">
        <img src="${mainImage}" 
             class="tw-w-full tw-h-auto tw-object-cover${enableHover && hoverImage ? ' tw-transition-opacity tw-duration-300 group-hover:tw-opacity-0' : ''}" 
             width="60" height="60" 
             alt="${title}"
             loading="lazy">
        ${
          hoverImage
            ? `
          <img src="${hoverImage}" 
               class="tw-w-full tw-h-auto tw-absolute tw-top-0 tw-left-0 tw-opacity-0 group-hover:tw-opacity-100 tw-transition-opacity tw-duration-300" 
               width="60" height="60" 
               alt="${title}"
               loading="lazy">
        `
            : ''
        }
      </a>
    </div>
  `

  // Generate price HTML
  const priceHTML = `
    <div class="tw-flex tw-items-center tw-gap-2">
      <span class="text-title3">${price}</span>
      ${
        compareAtPrice && compareAtPrice > price
          ? `<span class="text-title3 tw-line-through tw-text-neutral-6">${compareAtPrice}</span>`
          : ''
      }
    </div>
  `

  return `
    <li class="${containerClass}" role="listitem">
      ${imageHTML}
      <div class="tw-flex tw-flex-col tw-justify-center">
        <div class="relative">
          <h3 class="text-title3 tw-text-primary-velvet-black tw-uppercase">
            <a href="${url}">${title}</a>
          </h3>
        </div>
        <div class="relative tw-mt-2 tw-flex tw-flex-col">
          <div class="tw-w-full tw-flex tw-justify-between tw-items-end tw-gap-3">
            ${priceHTML}
          </div>
        </div>
      </div>
    </li>
  `
}

/**
 * Render recently viewed products
 */
export function renderRecentlyViewed(container: HTMLElement, products: RecentlyViewedProduct[]): void {
  if (!container) return

  if (products.length > 0) {
    const productsHTML = products
      .map((product) =>
        generateProductCardHTML(product, {
          enableHover: false,
          containerClass: 'search-nav__product-item tw-flex tw-items-center tw-gap-4'
        })
      )
      .join('')

    container.innerHTML = `<ul class="search-nav__recently-viewed-list tw-space-y-2">${productsHTML}</ul>`
  } else {
    container.innerHTML =
      '<div class="search-nav__recently-viewed-empty text-subtitle2 tw-text-neutral-6 tw-p-3">No recently viewed products</div>'
  }
}

/**
 * Render product search results with enhanced structure
 */
export function renderProducts(productsContainer: HTMLElement, products: PredictiveSearchProduct[]): void {
  if (!productsContainer) return

  if (products.length > 0) {
    const productsHTML = products
      .map((product) =>
        generateProductCardHTML(product, {
          enableHover: true,
          containerClass: 'search-nav__product-item tw-flex tw-items-center tw-gap-4'
        })
      )
      .join('')

    productsContainer.innerHTML = `<ul class="search-nav__products-list tw-space-y-2">${productsHTML}</ul>`
  } else {
    productsContainer.innerHTML =
      '<div class="search-nav__product-empty text-title3 tw-text-primary-velvet-black tw-p-3" role="listitem">No products found</div>'
  }
}

/**
 * Set loading state visibility
 */
export function setLoadingState(loading: HTMLElement, empty: HTMLElement, show: boolean): void {
  if (loading) {
    loading.classList.toggle('tw-hidden', !show)
  }
  if (empty) {
    empty.classList.toggle('tw-hidden', show)
  }
}

/**
 * Set empty state visibility
 */
export function setEmptyState(empty: HTMLElement, show: boolean): void {
  if (empty) {
    empty.classList.toggle('tw-hidden', !show)
  }
}

/**
 * Set all results button visibility
 */
export function setAllResultsVisibility(allResults: HTMLElement, show: boolean): void {
  if (allResults) {
    allResults.classList.toggle('tw-hidden', !show)
  }
}

/**
 * Set reset button visibility
 */
export function setResetButtonVisibility(resetButton: HTMLElement, show: boolean): void {
  if (resetButton) {
    resetButton.classList.toggle('tw-hidden', !show)
  }
}

/**
 * Handle click outside to close search nav popup
 */
export function handleClickOutsideSearchNav(element: HTMLElement, callback: () => void): () => void {
  const handleClick = (event: Event) => {
    if (!element.contains(event.target as Node)) {
      callback()
    }
  }

  document.addEventListener('mousedown', handleClick)

  return () => {
    document.removeEventListener('mousedown', handleClick)
  }
}

/**
 * Keyboard navigation utilities
 */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(
    container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"]), .search-nav__product-item, .search-nav__suggestion-item'
    )
  ).filter((el): el is HTMLElement => el instanceof HTMLElement)
}

export function trapFocus(container: HTMLElement, event: KeyboardEvent): void {
  const focusableElements = getFocusableElements(container)

  if (focusableElements.length === 0) return

  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]

  if (event.shiftKey) {
    if (document.activeElement === firstElement && lastElement) {
      event.preventDefault()
      lastElement.focus()
    }
  } else {
    if (document.activeElement === lastElement && firstElement) {
      event.preventDefault()
      firstElement.focus()
    }
  }
}

/**
 * Add keyboard focus styles
 */
export function addKeyboardFocus(element: HTMLElement): void {
  element.classList.add(SEARCH_NAV_CLASSNAMES.keyboardFocus)
}

export function removeKeyboardFocus(element: HTMLElement): void {
  element.classList.remove(SEARCH_NAV_CLASSNAMES.keyboardFocus)
}

/**
 * Clear all keyboard focus styles
 */
export function clearKeyboardFocus(container: HTMLElement): void {
  container.querySelectorAll(`.${SEARCH_NAV_CLASSNAMES.keyboardFocus}`).forEach((el) => {
    el.classList.remove(SEARCH_NAV_CLASSNAMES.keyboardFocus)
  })
}
