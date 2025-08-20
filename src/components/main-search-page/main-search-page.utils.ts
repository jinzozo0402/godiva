/**
 * Main Search Page Component Constants & Types
 */

// DOM selectors for main search page component elements
export const MAIN_SEARCH_PAGE_SELECTORS = {
  tabs: '[data-main-search-tabs]',
  tab: '[data-main-search-tab]',
  tabButton: '[data-main-search-tab-button]',
  tabContent: '[data-tab-content]',
  loadMoreProducts: '[data-load-more-products]',
  loadMoreRecipes: '[data-load-more-recipes]',
  loadMoreMedia: '[data-load-more-media]',
  loadMoreOther: '[data-load-more-other]',
  resultsGrid: '[data-search-results-grid]'
} as const

// Class names for main search page component elements
export const MAIN_SEARCH_PAGE_CLASSNAMES = {
  activeTab: 'main-search__tab--active',
  activeContent: 'main-search__tab-content--active'
} as const

// Load More Configuration
export type SearchType = 'products' | 'recipes' | 'media' | 'other'

export const LOAD_MORE_CONFIG: Record<
  SearchType,
  {
    btnSelector: string
    containerSelector: string
    view: string
    typeQuery: string
  }
> = {
  products: {
    btnSelector: '[data-load-more-products]',
    containerSelector: '[data-tab-content="products"] [data-search-results-grid]',
    view: 'products-json',
    typeQuery: 'product'
  },
  recipes: {
    btnSelector: '[data-load-more-recipes]',
    containerSelector: '[data-tab-content="recipes"] [data-search-results-grid]',
    view: 'recipes-json',
    typeQuery: 'article'
  },
  media: {
    btnSelector: '[data-load-more-media]',
    containerSelector: '[data-tab-content="media"] [data-search-results-grid]',
    view: 'media-json',
    typeQuery: 'article'
  },
  other: {
    btnSelector: '[data-load-more-other]',
    containerSelector: '[data-tab-content="other"] [data-search-results-grid]',
    view: 'other-json',
    typeQuery: 'page'
  }
}

/**
 * Tab switching logic
 */
export function setupTabSwitching(element: HTMLElement) {
  const tabButtons = element.querySelectorAll<HTMLElement>(MAIN_SEARCH_PAGE_SELECTORS.tabButton)
  const tabs = element.querySelectorAll<HTMLElement>(MAIN_SEARCH_PAGE_SELECTORS.tab)
  const tabContents = element.querySelectorAll<HTMLElement>(MAIN_SEARCH_PAGE_SELECTORS.tabContent)

  tabButtons.forEach((button) => {
    button.addEventListener('click', (e) => {
      e.preventDefault()
      const targetTab = button.dataset.mainSearchTabButton ?? ''

      if (targetTab === '') return

      tabs.forEach((tab) => tab.classList.remove(MAIN_SEARCH_PAGE_CLASSNAMES.activeTab))
      tabContents.forEach((content) => content.classList.remove(MAIN_SEARCH_PAGE_CLASSNAMES.activeContent))

      const activeTab = element.querySelector<HTMLElement>(`[data-main-search-tab="${targetTab}"]`)
      const activeContent = element.querySelector<HTMLElement>(`[data-tab-content="${targetTab}"]`)

      if (activeTab) activeTab.classList.add(MAIN_SEARCH_PAGE_CLASSNAMES.activeTab)
      if (activeContent) activeContent.classList.add(MAIN_SEARCH_PAGE_CLASSNAMES.activeContent)
    })
  })
}

/**
 * Get current search query from URL
 */
export function getSearchQuery(): string {
  const urlParams = new URLSearchParams(window.location.search)
  const query = urlParams.get('q') ?? ''

  return encodeURIComponent(query)
}

/**
 * Get current page from button data attribute
 */
export function getCurrentPage(btn: HTMLElement): number {
  const page = btn.getAttribute('data-page')

  return page ? Number(page) : 1
}

/**
 * Get total items from button data attribute
 */
export function getTotalItems(btn: HTMLElement): number {
  const totalItems = btn.getAttribute('data-total-items')

  return totalItems ? Number(totalItems) : 0
}

/**
 * Check if there are more items to load
 */
export function hasMoreItems(btn: HTMLElement, perPage: number = 12): boolean {
  const currentPage = getCurrentPage(btn)
  const totalItems = getTotalItems(btn)
  const itemsShown = currentPage * perPage

  return itemsShown < totalItems
}

/**
 * Set current page to button data attribute
 */
export function setCurrentPage(btn: HTMLElement, page: number) {
  btn.setAttribute('data-page', String(page))
}

/**
 * Load next page for a specific search type
 */
export async function loadNextPage(type: SearchType) {
  const { btnSelector, containerSelector, view, typeQuery } = LOAD_MORE_CONFIG[type]
  const btn = document.querySelector<HTMLButtonElement>(btnSelector)

  if (!btn) return

  btn.disabled = true
  btn.textContent = 'Loading...'

  const currentPage = getCurrentPage(btn)
  const nextPage = currentPage + 1
  const url = `/search?view=${view}&q=${getSearchQuery()}&page=${nextPage}&type=${typeQuery}`

  try {
    const res = await fetch(url, { credentials: 'same-origin' })

    if (!res.ok) throw new Error(`Network response was not ok: ${res.status}`)

    const html = await res.text()

    if (!html || html.trim().length === 0) {
      btn.textContent = 'No more items'
      btn.disabled = true

      return
    }

    const container = document.querySelector<HTMLElement>(containerSelector)

    if (!container) return

    // Parse HTML and append elements
    const tempDiv = document.createElement('div')

    tempDiv.innerHTML = html.trim()

    while (tempDiv.firstElementChild) {
      container.appendChild(tempDiv.firstElementChild)
    }

    setCurrentPage(btn, nextPage)
    btn.disabled = false
    btn.textContent = 'Load More'

    // Check if we've loaded all items
    if (!hasMoreItems(btn)) {
      btn.textContent = 'No more items'
      btn.disabled = true
    }
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Load more error for', type, err)
    btn.textContent = 'Error. Retry?'
    btn.disabled = false
  }
}

/**
 * Setup load more functionality for all search types
 */
export function setupLoadMore() {
  ;(['products', 'recipes', 'media', 'other'] as SearchType[]).forEach((type) => {
    const { btnSelector } = LOAD_MORE_CONFIG[type]
    const btn = document.querySelector<HTMLButtonElement>(btnSelector)

    if (btn) {
      btn.addEventListener('click', () => loadNextPage(type))
    }
  })
}
