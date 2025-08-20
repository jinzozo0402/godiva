/**
 * Selectors for main-search-bar DOM elements
 */
export const MAIN_SEARCH_BAR_SELECTORS = {
  container: '.main-search-bar-container',
  input: '[data-main-search-input]',
  clearBtn: '[data-main-search-clear]',
  resultsCount: '[data-main-search-results-count]',
  results: '[data-main-search-results]',
  form: 'form'
}

/**
 * Default configuration for main-search-bar
 */
export const MAIN_SEARCH_BAR_DEFAULTS = {
  debounceDelay: 300,
  maxProductResults: 3
}

/**
 * Clear the search results and result count in the main search bar container
 * @param container HTMLElement - the main search bar container
 */
export function clearMainSearchBarResults(container: HTMLElement) {
  const results = container.querySelector<HTMLElement>(MAIN_SEARCH_BAR_SELECTORS.results)
  // const resultsCount = container.querySelector<HTMLElement>(MAIN_SEARCH_BAR_SELECTORS.resultsCount)

  if (results) results.innerHTML = ''
  // if (resultsCount) resultsCount.innerHTML = ''
}
