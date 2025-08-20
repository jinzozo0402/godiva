/**
 * Collection component DOM selectors
 * Organized by functionality for better maintainability
 */
export const COLLECTION_SELECTORS = {
  // Core elements
  facetsForm: '[data-facets-form]',
  grid: '[data-collection-grid]',
  facetsList: '[data-facets-list]',

  // Pagination
  pagination: '[data-pagination]',
  paginationLink: '[data-pagination-link]',

  // Filter controls
  filterOpen: '[data-facets-filter-trigger]',
  filterClose: '[data-facets-close-btn]',
  facetsSubmit: '[data-facets-submit]',

  // Filter inputs
  facetInput: '[data-facet-input]',
  facetInputPrice: '[data-facet-input-price]',
  facetSortByInput: '[data-facet-sort-by-input]',
  filterActiveCount: '[data-filter-active-count]',
  filterActiveCountPrice: '[data-filter-active-count-price]',

  // Sort controls
  sortByValue: '[data-sort-by-value]',
  sortByTrigger: '[data-sort-by-trigger]',
  sortByListContainer: '[data-sort-by-list-container]',
  sortByResultsCount: '[data-sort-by-results-count]',
  sortByContainerInner: '[data-sort-by-container-inner]',

  // Active filters
  activeFilters: '[data-active-filters]',
  activeFiltersItem: '[data-active-filters-item]',
  activeFiltersItemRemove: '[data-active-filters-item-remove]',
  activeFiltersItemRemovePrice: '[data-active-filters-item-remove-price]',
  activeFiltersClearAll: '[data-active-filters-clear-all]',
  activeFiltersList: '[data-active-filters-list]',
  activeFiltersItemRemoveIcon: '.facets__active-filters-item-remove-icon',
  activeFiltersShowMore: '[data-active-filters-show-more]',
  activeFiltersShowLess: '[data-active-filters-show-less]',
  activeFiltersToggle: '[data-active-filters-toggle]'
} as const

/**
 * Collection component CSS class names
 */
export const COLLECTION_CLASSNAMES = {
  loading: 'is-loading',
  modalOpen: 'is-open'
} as const

/**
 * Fetch page HTML content via AJAX for collection updates
 * Automatically adds section-id parameter for Shopify section rendering
 *
 * @param url - Target URL to fetch content from
 * @returns Promise resolving to HTML content string
 * @throws Error if fetch fails or returns empty content
 */
export async function fetchPageSection(url: string): Promise<string> {
  try {
    const cleanUrl = new URL(url, window.location.origin)

    if (!cleanUrl.searchParams.has('section-id')) {
      const sectionElement = document.querySelector('[data-section-id]')

      if (sectionElement) {
        const sectionId = sectionElement.getAttribute('data-section-id')

        if (sectionId) {
          cleanUrl.searchParams.set('section-id', sectionId)
        }
      }
    }

    const response = await fetch(cleanUrl.toString(), {
      method: 'GET',
      headers: {
        'X-Requested-With': 'XMLHttpRequest',
        Accept: 'text/html',
        'Cache-Control': 'no-cache'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const html = await response.text()

    if (!html || html.trim().length === 0) {
      throw new Error('Empty response received')
    }

    return html
  } catch (error) {
    throw new Error(`Failed to fetch page: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Clean collection URL parameters to only include allowed Shopify parameters
 * Filters out unwanted query parameters while preserving filtering and sorting state
 *
 * @param url - URL to clean (absolute or relative)
 * @returns Cleaned URL with only allowed Shopify collection parameters
 */
export function cleanCollectionUrl(url: string): string {
  const urlObj = new URL(url, window.location.origin)
  const allowedParams = ['page', 'sort_by', 'q', 'view', 'constraint', 'filter.v.price', 'filter.v.price.lte']
  const newParams = new URLSearchParams()

  for (const [key, value] of urlObj.searchParams) {
    if (allowedParams.includes(key) || key.startsWith('filter.')) {
      newParams.append(key, value)
    }
  }

  return urlObj.pathname + (newParams.toString() ? `?${newParams.toString()}` : '')
}
