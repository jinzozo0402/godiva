/**
 * Enhanced Main Search Bar logic module
 * Based on Horizon theme with improved predictive search, clear functionality, and result rendering
 */
import { buildComponent } from '#components/base'
import { debounce } from 'lodash'
import type { PredictiveSearchProduct } from 'src/components/search-nav/search-nav.utils'
import { fetchPredictiveSearch } from 'src/components/search-nav/search-nav.utils'
import { clearMainSearchBarResults, MAIN_SEARCH_BAR_DEFAULTS, MAIN_SEARCH_BAR_SELECTORS } from './main-search-bar.utils'

/**
 * Enhanced product card HTML with better styling and hover effects
 */
function renderProductCard(product: PredictiveSearchProduct): string {
  const title = product.custom_title || product.title
  const mainImage = product.image || (product.featured_image && product.featured_image.url) || ''
  const price = product.price
  const compareAtPrice = product.compare_at_price_max

  return `
    <li class="main-search-result-item tw-flex tw-items-center tw-gap-4">
      <div class="main-search-result-item__image tw-relative tw-max-w-16">
        <a href="${product.url}" class="tw-block tw-relative tw-overflow-hidden tw-bg-secondary-product-gradient">
          <img src="${mainImage}" 
            class="tw-w-full tw-h-auto tw-object-cover" 
            alt="${title}"
            loading="lazy">
        </a>
      </div>
      <div class="main-search-result-item__content">
        <h4 class="main-search-result-item__title text-title3 tw-text-primary-velvet-black tw-uppercase">
          <a href="${product.url}">${title}</a>
        </h4>
        <div class="main-search-result-item__meta tw-flex tw-items-center tw-gap-2 tw-mt-1">
          <div class="main-search-result-item__price tw-flex tw-items-center tw-gap-2 tw-mt-2">
            <span class="text-title3">${price}</span>
            ${
              compareAtPrice && compareAtPrice > price
                ? `<span class="text-title3 tw-line-through tw-text-neutral-6">${compareAtPrice}</span>`
                : ''
            }
          </div>
          ${product.product_type ? `<span class="text-caption tw-text-neutral-6 tw-capitalize tw-text-title3">${product.product_type}</span>` : ''}
        </div>
      </div>
    </li>
  `
}

/**
 * Render the product search results into the results container with enhanced structure
 */
function renderProductResults(resultsEl: HTMLElement | null, products: PredictiveSearchProduct[]): void {
  if (!resultsEl) return

  if (products.length > 0) {
    const productLimit = products.slice(0, 3)
    const productsHTML = productLimit.map(renderProductCard).join('')

    resultsEl.innerHTML = `
      <ul class="main-search-results-list" role="listbox">
        ${productsHTML}
      </ul>
    `
  } else {
    resultsEl.innerHTML = ``
  }
}

/**
 * Show loading state with spinner
 */
function showLoadingState(resultsEl: HTMLElement | null): void {
  if (!resultsEl) return

  resultsEl.innerHTML = `
    <div class="main-search-loading__spinner tw-w-6 tw-h-6 tw-border-2 tw-border-neutral-10 tw-border-t-primary-velvet-black tw-rounded-full tw-animate-spin tw-mx-auto tw-mb-2"></div>
  `
}

/**
 * Show error state
 */
function showErrorState(resultsEl: HTMLElement | null): void {
  if (!resultsEl) return

  resultsEl.innerHTML = `
    <div class="main-search-error tw-p-4 tw-text-center">
      <p class="main-search-error__text tw-text-neutral-6 tw-text-title2">Unable to search right now</p>
    </div>
  `
}

/**
 * Initialize enhanced main search bar logic for a given container
 * @param container HTMLElement - the main search bar container
 */
function setupMainSearchBar(container: HTMLElement) {
  const inputEl = container.querySelector<HTMLInputElement>(MAIN_SEARCH_BAR_SELECTORS.input)
  const clearBtnEl = container.querySelector<HTMLButtonElement>(MAIN_SEARCH_BAR_SELECTORS.clearBtn)
  const resultsCountEl = container.querySelector<HTMLElement>(MAIN_SEARCH_BAR_SELECTORS.resultsCount)
  const resultsEl = container.querySelector<HTMLElement>(MAIN_SEARCH_BAR_SELECTORS.results)
  const formEl = container.querySelector<HTMLFormElement>(MAIN_SEARCH_BAR_SELECTORS.form)

  let activeFetch: AbortController | null = null

  function clearResults() {
    clearMainSearchBarResults(container)
    if (resultsEl) {
      resultsEl.innerHTML = ''
    }
  }

  function handleClear() {
    if (inputEl) {
      inputEl.value = ''
      inputEl.focus()
    }
    clearResults()

    // Cancel any active fetch
    if (activeFetch) {
      activeFetch.abort()
      activeFetch = null
    }
  }

  async function handleInput() {
    const query = inputEl?.value.trim() || ''

    clearResults()

    if (!query) {
      return
    }

    // Cancel previous fetch
    if (activeFetch) {
      activeFetch.abort()
    }

    activeFetch = new AbortController()

    if (resultsCountEl) {
      resultsCountEl.textContent = 'Searching...'
    }

    if (resultsEl) {
      showLoadingState(resultsEl)
    }

    try {
      const data = await fetchPredictiveSearch(query, 'main-search-bar')
      const productResults: PredictiveSearchProduct[] = data.resources?.results?.products || []

      // if (resultsCountEl) {
      //   if (productResults.length > 0) {
      //     resultsCountEl.textContent = `${productResults.length} results for "${query}"`
      //   } else {
      //     resultsCountEl.textContent = `No results for "${query}"`
      //   }
      // }

      if (resultsEl) {
        renderProductResults(resultsEl, productResults)
      }
    } catch (error) {
      if (resultsCountEl) {
        resultsCountEl.textContent = 'Search error'
      }

      if (resultsEl) {
        showErrorState(resultsEl)
      }
    } finally {
      activeFetch = null
    }
  }

  // Event listeners

  if (inputEl) {
    inputEl.addEventListener('keyup', debounce(handleInput, MAIN_SEARCH_BAR_DEFAULTS.debounceDelay))

    // Handle focus to show results if there's a query
    inputEl.addEventListener('focus', () => {
      if (inputEl.value.trim()) {
        handleInput()
      }
    })

    // Handle escape key
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        clearResults()
        inputEl.blur()
      }
    })
  }

  if (clearBtnEl) {
    clearBtnEl.addEventListener('click', handleClear)
  }

  if (formEl) {
    formEl.addEventListener('submit', (e) => {
      e.preventDefault()
      if (inputEl && inputEl.value.trim()) {
        window.location.href = '/search?q=' + encodeURIComponent(inputEl.value.trim())
      }
    })
  }
}

/**
 * Main Search Bar Component
 * Enhanced predictive search with product results, loading states, and clear functionality
 */
export const MainSearchBar = buildComponent({
  name: 'main-search-bar',
  onConnected(element) {
    setupMainSearchBar(element)
  }
})

export { setupMainSearchBar }
