import { debounce, isMobileDevice } from '#libs/common'

export const BLOG_SELECTORS = {
  ARTICLES: '[data-articles]',
  FILTER_ITEM: '[data-blog-filter-item]',
  FILTER_TRIGGER: '[data-main-blog-filter-trigger]',
  FILTERS_CONTAINER: '[data-main-blog-filters-container]',
  FILTERS_SUBMIT: '[data-main-blog-filters-submit]',
  FILTERS_CLOSE_BTN: '[data-main-blog-filters-close-btn]',
  LOAD_MORE_BTN: '[data-main-blog-load-more]',
  FILTER_ITEM_CONTAINER: '[data-main-blog-filter-item-container]',
  ARTICLE_COUNT: '[data-main-blog-articles-count]'
} as const

export const BLOG_CLASSES = {
  isOpen: 'is-open',
  isLoading: 'is-loading',
  isHidden: 'is-hidden'
} as const

export const BLOG_ENDPOINTS = {
  SEARCH: '/search?type=article&view=recipe'
} as const

export const BLOG_CONFIG = {
  ARTICLES_PER_PAGE: 12
} as const

export interface BlogFilterState {
  currentPage: number
  activeFilters: string[]
  isLoading: boolean
  hasMorePages: boolean
  totalArticles: number
  loadedArticles: number
}

export interface BlogApiResponse {
  html: string
  total: number
  current_page: number
  total_pages: number
  articles_per_page: number
  has_more_pages: boolean
  loaded_articles: number
}

/**
 * Gets the current blog URL with JSON view parameter
 */
export function getCurrentBlogUrl(): string {
  return `${window.location.pathname}?view=recipe-json`
}

/**
 * Formats filter values for Shopify search query
 */
export function formatFilterQuery(filterValues: string[]): string {
  if (filterValues.length === 0) return ''

  const tags = filterValues.map((value) => {
    // For tags with spaces or special characters, wrap in quotes
    return /[\s&(),:+\-[\]]/.test(value) ? `tag:"${value.replace(/"/g, '\\"')}"` : `tag:${value}`
  })

  return tags.join(' OR ')
}

/**
 * Builds URL for API requests based on filter state
 */
export function getFetchUrl(filterState: BlogFilterState, page?: number): string {
  const targetPage = page || filterState.currentPage
  const isFiltered = filterState.activeFilters.length > 0

  if (isFiltered) {
    // Search endpoint for filtered requests
    const query = formatFilterQuery(filterState.activeFilters)
    const params = new URLSearchParams()

    params.set('q', query)
    if (targetPage > 1) params.set('page', targetPage.toString())

    return `${BLOG_ENDPOINTS.SEARCH}&${params.toString()}`
  } else {
    // Blog endpoint for unfiltered requests
    const blogUrl = getCurrentBlogUrl()

    return targetPage > 1 ? `${blogUrl}&page=${targetPage}` : blogUrl
  }
}

/**
 * Updates the article count display element
 */
export function updateArticleCount(element: Element, count: number): void {
  const countElement = element.querySelector<HTMLElement>(BLOG_SELECTORS.ARTICLE_COUNT)

  if (countElement) {
    countElement.textContent = count.toString()
  }
}

/**
 * Gets the initial article count from the page
 */
export function getInitialArticleCount(element: Element): number {
  const countElement = element.querySelector<HTMLElement>(BLOG_SELECTORS.ARTICLE_COUNT)

  return countElement?.textContent ? parseInt(countElement.textContent.trim(), 10) || 0 : 0
}

/**
 * Parses JSON response from blog API
 */
export function parseBlogApiResponse(responseText: string): BlogApiResponse | null {
  try {
    return JSON.parse(responseText) as BlogApiResponse
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to parse blog API response:', error)

    return null
  }
}

/**
 * Determines if load more button should be visible
 */
export function shouldShowLoadMore(filterState: BlogFilterState): boolean {
  return filterState.hasMorePages && filterState.loadedArticles < filterState.totalArticles
}

// Re-export global utilities for convenience
export { debounce, isMobileDevice }
