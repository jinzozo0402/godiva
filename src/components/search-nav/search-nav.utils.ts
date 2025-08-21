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
  resetButton: '[data-search-nav-reset]',
  suggestionsDefault: '[data-search-nav-suggestions-default]',
  productsDefault: '[data-search-nav-products-default]'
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
      <a href="${url}" class="tw-block tw-size-16 tw-relative tw-overflow-hidden tw-bg-secondary-product-gradient${enableHover ? ' tw-rounded-md' : ''}">
      ${
        mainImage
          ? `
            <img src="${mainImage}" 
              class="tw-w-full tw-h-auto tw-object-cover${enableHover && hoverImage ? ' tw-transition-opacity tw-duration-300 group-hover:tw-opacity-0' : ''}" 
              width="60" height="60" 
              alt="${title}"
              loading="lazy">`
          : `
            <svg class="tw-w-full tw-h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 525.5 525.5"><path d="M375.5 345.2c0-.1 0-.1 0 0 0-.1 0-.1 0 0-1.1-2.9-2.3-5.5-3.4-7.8-1.4-4.7-2.4-13.8-.5-19.8 3.4-10.6 3.6-40.6 1.2-54.5-2.3-14-12.3-29.8-18.5-36.9-5.3-6.2-12.8-14.9-15.4-17.9 8.6-5.6 13.3-13.3 14-23 0-.3 0-.6.1-.8.4-4.1-.6-9.9-3.9-13.5-2.1-2.3-4.8-3.5-8-3.5h-54.9c-.8-7.1-3-13-5.2-17.5-6.8-13.9-12.5-16.5-21.2-16.5h-.7c-8.7 0-14.4 2.5-21.2 16.5-2.2 4.5-4.4 10.4-5.2 17.5h-48.5c-3.2 0-5.9 1.2-8 3.5-3.2 3.6-4.3 9.3-3.9 13.5 0 .2 0 .5.1.8.7 9.8 5.4 17.4 14 23-2.6 3.1-10.1 11.7-15.4 17.9-6.1 7.2-16.1 22.9-18.5 36.9-2.2 13.3-1.2 47.4 1 54.9 1.1 3.8 1.4 14.5-.2 19.4-1.2 2.4-2.3 5-3.4 7.9-4.4 11.6-6.2 26.3-5 32.6 1.8 9.9 16.5 14.4 29.4 14.4h176.8c12.9 0 27.6-4.5 29.4-14.4 1.2-6.5-.5-21.1-5-32.7zm-97.7-178c.3-3.2.8-10.6-.2-18 2.4 4.3 5 10.5 5.9 18h-5.7zm-36.3-17.9c-1 7.4-.5 14.8-.2 18h-5.7c.9-7.5 3.5-13.7 5.9-18zm4.5-6.9c0-.1.1-.2.1-.4 4.4-5.3 8.4-5.8 13.1-5.8h.7c4.7 0 8.7.6 13.1 5.8 0 .1 0 .2.1.4 3.2 8.9 2.2 21.2 1.8 25h-30.7c-.4-3.8-1.3-16.1 1.8-25zm-70.7 42.5c0-.3 0-.6-.1-.9-.3-3.4.5-8.4 3.1-11.3 1-1.1 2.1-1.7 3.4-2.1l-.6.6c-2.8 3.1-3.7 8.1-3.3 11.6 0 .2 0 .5.1.8.3 3.5.9 11.7 10.6 18.8.3.2.8.2 1-.2.2-.3.2-.8-.2-1-9.2-6.7-9.8-14.4-10-17.7 0-.3 0-.6-.1-.8-.3-3.2.5-7.7 3-10.5.8-.8 1.7-1.5 2.6-1.9h155.7c1 .4 1.9 1.1 2.6 1.9 2.5 2.8 3.3 7.3 3 10.5 0 .2 0 .5-.1.8-.3 3.6-1 13.1-13.8 20.1-.3.2-.5.6-.3 1 .1.2.4.4.6.4.1 0 .2 0 .3-.1 13.5-7.5 14.3-17.5 14.6-21.3 0-.3 0-.5.1-.8.4-3.5-.5-8.5-3.3-11.6l-.6-.6c1.3.4 2.5 1.1 3.4 2.1 2.6 2.9 3.5 7.9 3.1 11.3 0 .3 0 .6-.1.9-1.5 20.9-23.6 31.4-65.5 31.4h-43.8c-41.8 0-63.9-10.5-65.4-31.4zm91 89.1h-7c0-1.5 0-3-.1-4.2-.2-12.5-2.2-31.1-2.7-35.1h3.6c.8 0 1.4-.6 1.4-1.4v-14.1h2.4v14.1c0 .8.6 1.4 1.4 1.4h3.7c-.4 3.9-2.4 22.6-2.7 35.1v4.2zm65.3 11.9h-16.8c-.4 0-.7.3-.7.7 0 .4.3.7.7.7h16.8v2.8h-62.2c0-.9-.1-1.9-.1-2.8h33.9c.4 0 .7-.3.7-.7 0-.4-.3-.7-.7-.7h-33.9c-.1-3.2-.1-6.3-.1-9h62.5v9zm-12.5 24.4h-6.3l.2-1.6h5.9l.2 1.6zm-5.8-4.5l1.6-12.3h2l1.6 12.3h-5.2zm-57-19.9h-62.4v-9h62.5c0 2.7 0 5.8-.1 9zm-62.4 1.4h62.4c0 .9-.1 1.8-.1 2.8H194v-2.8zm65.2 0h7.3c0 .9.1 1.8.1 2.8H259c.1-.9.1-1.8.1-2.8zm7.2-1.4h-7.2c.1-3.2.1-6.3.1-9h7c0 2.7 0 5.8.1 9zm-7.7-66.7v6.8h-9v-6.8h9zm-8.9 8.3h9v.7h-9v-.7zm0 2.1h9v2.3h-9v-2.3zm26-1.4h-9v-.7h9v.7zm-9 3.7v-2.3h9v2.3h-9zm9-5.9h-9v-6.8h9v6.8zm-119.3 91.1c-2.1-7.1-3-40.9-.9-53.6 2.2-13.5 11.9-28.6 17.8-35.6 5.6-6.5 13.5-15.7 15.7-18.3 11.4 6.4 28.7 9.6 51.8 9.6h6v14.1c0 .8.6 1.4 1.4 1.4h5.4c.3 3.1 2.4 22.4 2.7 35.1 0 1.2.1 2.6.1 4.2h-63.9c-.8 0-1.4.6-1.4 1.4v16.1c0 .8.6 1.4 1.4 1.4H256c-.8 11.8-2.8 24.7-8 33.3-2.6 4.4-4.9 8.5-6.9 12.2-.4.7-.1 1.6.6 1.9.2.1.4.2.6.2.5 0 1-.3 1.3-.8 1.9-3.7 4.2-7.7 6.8-12.1 5.4-9.1 7.6-22.5 8.4-34.7h7.8c.7 11.2 2.6 23.5 7.1 32.4.2.5.8.8 1.3.8.2 0 .4 0 .6-.2.7-.4 1-1.2.6-1.9-4.3-8.5-6.1-20.3-6.8-31.1H312l-2.4 18.6c-.1.4.1.8.3 1.1.3.3.7.5 1.1.5h9.6c.4 0 .8-.2 1.1-.5.3-.3.4-.7.3-1.1l-2.4-18.6H333c.8 0 1.4-.6 1.4-1.4v-16.1c0-.8-.6-1.4-1.4-1.4h-63.9c0-1.5 0-2.9.1-4.2.2-12.7 2.3-32 2.7-35.1h5.2c.8 0 1.4-.6 1.4-1.4v-14.1h6.2c23.1 0 40.4-3.2 51.8-9.6 2.3 2.6 10.1 11.8 15.7 18.3 5.9 6.9 15.6 22.1 17.8 35.6 2.2 13.4 2 43.2-1.1 53.1-1.2 3.9-1.4 8.7-1 13-1.7-2.8-2.9-4.4-3-4.6-.2-.3-.6-.5-.9-.6h-.5c-.2 0-.4.1-.5.2-.6.5-.8 1.4-.3 2 0 0 .2.3.5.8 1.4 2.1 5.6 8.4 8.9 16.7h-42.9v-43.8c0-.8-.6-1.4-1.4-1.4s-1.4.6-1.4 1.4v44.9c0 .1-.1.2-.1.3 0 .1 0 .2.1.3v9c-1.1 2-3.9 3.7-10.5 3.7h-7.5c-.4 0-.7.3-.7.7 0 .4.3.7.7.7h7.5c5 0 8.5-.9 10.5-2.8-.1 3.1-1.5 6.5-10.5 6.5H210.4c-9 0-10.5-3.4-10.5-6.5 2 1.9 5.5 2.8 10.5 2.8h67.4c.4 0 .7-.3.7-.7 0-.4-.3-.7-.7-.7h-67.4c-6.7 0-9.4-1.7-10.5-3.7v-54.5c0-.8-.6-1.4-1.4-1.4s-1.4.6-1.4 1.4v43.8h-43.6c4.2-10.2 9.4-17.4 9.5-17.5.5-.6.3-1.5-.3-2s-1.5-.3-2 .3c-.1.2-1.4 2-3.2 5 .1-4.9-.4-10.2-1.1-12.8zm221.4 60.2c-1.5 8.3-14.9 12-26.6 12H174.4c-11.8 0-25.1-3.8-26.6-12-1-5.7.6-19.3 4.6-30.2H197v9.8c0 6.4 4.5 9.7 13.4 9.7h105.4c8.9 0 13.4-3.3 13.4-9.7v-9.8h44c4 10.9 5.6 24.5 4.6 30.2z"></path><path d="M286.1 359.3c0 .4.3.7.7.7h14.7c.4 0 .7-.3.7-.7 0-.4-.3-.7-.7-.7h-14.7c-.3 0-.7.3-.7.7zm5.3-145.6c13.5-.5 24.7-2.3 33.5-5.3.4-.1.6-.5.4-.9-.1-.4-.5-.6-.9-.4-8.6 3-19.7 4.7-33 5.2-.4 0-.7.3-.7.7 0 .4.3.7.7.7zm-11.3.1c.4 0 .7-.3.7-.7 0-.4-.3-.7-.7-.7H242c-19.9 0-35.3-2.5-45.9-7.4-.4-.2-.8 0-.9.3-.2.4 0 .8.3.9 10.8 5 26.4 7.5 46.5 7.5h38.1zm-7.2 116.9c.4.1.9.1 1.4.1 1.7 0 3.4-.7 4.7-1.9 1.4-1.4 1.9-3.2 1.5-5-.2-.8-.9-1.2-1.7-1.1-.8.2-1.2.9-1.1 1.7.3 1.2-.4 2-.7 2.4-.9.9-2.2 1.3-3.4 1-.8-.2-1.5.3-1.7 1.1s.2 1.5 1 1.7z"></path><path d="M275.5 331.6c-.8 0-1.4.6-1.5 1.4 0 .8.6 1.4 1.4 1.5h.3c3.6 0 7-2.8 7.7-6.3.2-.8-.4-1.5-1.1-1.7-.8-.2-1.5.4-1.7 1.1-.4 2.3-2.8 4.2-5.1 4zm5.4 1.6c-.6.5-.6 1.4-.1 2 1.1 1.3 2.5 2.2 4.2 2.8.2.1.3.1.5.1.6 0 1.1-.3 1.3-.9.3-.7-.1-1.6-.8-1.8-1.2-.5-2.2-1.2-3-2.1-.6-.6-1.5-.6-2.1-.1zm-38.2 12.7c.5 0 .9 0 1.4-.1.8-.2 1.3-.9 1.1-1.7-.2-.8-.9-1.3-1.7-1.1-1.2.3-2.5-.1-3.4-1-.4-.4-1-1.2-.8-2.4.2-.8-.3-1.5-1.1-1.7-.8-.2-1.5.3-1.7 1.1-.4 1.8.1 3.7 1.5 5 1.2 1.2 2.9 1.9 4.7 1.9z"></path><path d="M241.2 349.6h.3c.8 0 1.4-.7 1.4-1.5s-.7-1.4-1.5-1.4c-2.3.1-4.6-1.7-5.1-4-.2-.8-.9-1.3-1.7-1.1-.8.2-1.3.9-1.1 1.7.7 3.5 4.1 6.3 7.7 6.3zm-9.7 3.6c.2 0 .3 0 .5-.1 1.6-.6 3-1.6 4.2-2.8.5-.6.5-1.5-.1-2s-1.5-.5-2 .1c-.8.9-1.8 1.6-3 2.1-.7.3-1.1 1.1-.8 1.8 0 .6.6.9 1.2.9z"></path></svg>
        `
      }
        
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

    productsContainer.innerHTML = `<ul class="search-nav__products-list">${productsHTML}</ul>`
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
