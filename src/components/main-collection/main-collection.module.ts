import { buildComponent } from '#components/base'
import {
  cleanCollectionUrl,
  COLLECTION_CLASSNAMES,
  COLLECTION_SELECTORS,
  fetchPageSection
} from './main-collection.utils'

import 'src/components/collection-promo-card/collection-promo-card.css'
import 'src/components/facets/facets.css'
import 'src/components/pagination/pagination.css'
import './main-collection.css'

export const MainCollection = buildComponent({
  name: 'main-collection',
  onConnected(element) {
    // Store last selected price range values
    let lastPriceRangeValues: string[] = []
    let lastLuxuryGiftsValue: string | null = null
    let isUpdating = false // Prevent multiple simultaneous updates
    let lastChangedInput: HTMLInputElement | null = null // Track last changed input
    let lastChangeTime = 0 // Track last change time
    const processingInputs = new Set<HTMLInputElement>() // Track currently processing inputs

    /**
     * Get storage key for price range values
     */
    function getPriceRangeStorageKey(): string {
      const collectionHandle = window.location.pathname.split('/').pop() || 'all'

      return `price_range_${collectionHandle}`
    }

    /**
     * Save price range values to localStorage
     */
    function savePriceRangeValues(values: string[]) {
      try {
        const key = getPriceRangeStorageKey()

        localStorage.setItem(key, JSON.stringify(values))
      } catch {
        // Silent fail for localStorage errors
      }
    }

    /**
     * Load price range values from localStorage
     */
    function loadPriceRangeValues(): string[] {
      try {
        const key = getPriceRangeStorageKey()
        const stored = localStorage.getItem(key)

        return stored ? JSON.parse(stored) : []
      } catch {
        // Silent fail for localStorage errors
        return []
      }
    }

    /**
     * Clear price range values from localStorage
     */
    function clearPriceRangeValues() {
      try {
        const key = getPriceRangeStorageKey()
        const luxuryGiftsKey = getLuxuryGiftsStorageKey()

        localStorage.removeItem(key)
        localStorage.removeItem(luxuryGiftsKey)
      } catch {
        // Silent fail for localStorage errors
      }
    }

    /**
     * Get storage key for luxury gifts value
     */
    function getLuxuryGiftsStorageKey(): string {
      const collectionHandle = window.location.pathname.split('/').pop() || 'all'

      return `luxury_gifts_${collectionHandle}`
    }

    /**
     * Save luxury gifts value to localStorage
     */
    function saveLuxuryGiftsValue(value: string | null) {
      try {
        const key = getLuxuryGiftsStorageKey()

        if (value) {
          localStorage.setItem(key, value)
        } else {
          localStorage.removeItem(key)
        }
      } catch {
        // Silent fail for localStorage errors
      }
    }

    /**
     * Load luxury gifts value from localStorage
     */
    function loadLuxuryGiftsValue(): string | null {
      try {
        const key = getLuxuryGiftsStorageKey()

        return localStorage.getItem(key)
      } catch {
        // Silent fail for localStorage errors
        return null
      }
    }

    /**
     * Handle first page load - restore price range selections from localStorage
     */
    function handleFirstLoad() {
      const storedValues = loadPriceRangeValues()
      const storedLuxuryGiftsValue = loadLuxuryGiftsValue()

      // Update lastPriceRangeValues
      lastPriceRangeValues = storedValues
      lastLuxuryGiftsValue = storedLuxuryGiftsValue

      // Check corresponding checkboxes for regular price ranges
      storedValues.forEach((val) => {
        const selector = `${COLLECTION_SELECTORS.facetInputPrice}[value="${val}"]`
        const input = element.querySelector<HTMLInputElement>(selector)

        if (input) input.checked = true
      })

      // Check luxury gifts checkbox if stored
      if (storedLuxuryGiftsValue) {
        const luxuryGiftsSelector = `${COLLECTION_SELECTORS.facetInputPrice}[value="${storedLuxuryGiftsValue}"]`
        const luxuryGiftsInput = element.querySelector<HTMLInputElement>(luxuryGiftsSelector)

        if (luxuryGiftsInput) luxuryGiftsInput.checked = true
      }

      // Update active count display
      const filterActiveCountPrice = element.querySelector<HTMLSpanElement>(COLLECTION_SELECTORS.filterActiveCountPrice)

      if (filterActiveCountPrice) {
        const totalActiveFilters = storedValues.length + (storedLuxuryGiftsValue ? 1 : 0)

        filterActiveCountPrice.innerHTML = `(${totalActiveFilters})`
      }

      // Add active filter items if they don't exist
      const activeFiltersContainer = element.querySelector(COLLECTION_SELECTORS.activeFilters)

      if (activeFiltersContainer) {
        const listContainer = activeFiltersContainer.querySelector<HTMLDivElement>(
          COLLECTION_SELECTORS.activeFiltersList
        )
        const templateIcon = activeFiltersContainer.querySelector(COLLECTION_SELECTORS.activeFiltersItemRemoveIcon)

        // Add regular price range filters
        storedValues.forEach((val) => {
          if (listContainer?.querySelector(`[data-value="${val}"]`)) return
          const input = element.querySelector<HTMLInputElement>(
            `${COLLECTION_SELECTORS.facetInputPrice}[value="${val}"]`
          )
          const label = input?.closest('label')?.textContent?.trim() || val
          const item = document.createElement('div')

          item.className = 'facets__active-filters-item text-overline'
          item.setAttribute('data-active-filters-item', '')
          item.setAttribute('data-value', val)
          item.textContent = label
          const removeLink = document.createElement('a')

          removeLink.href = `${window.location.pathname}?filter.v.price.lte=${val}`
          removeLink.setAttribute('data-active-filters-item-remove-price', '')
          removeLink.setAttribute('role', 'button')
          removeLink.setAttribute('aria-label', `Remove filter ${label}`)
          if (templateIcon) removeLink.appendChild(templateIcon.cloneNode(true))
          item.appendChild(removeLink)
          listContainer?.appendChild(item)
        })

        // Add luxury gifts filter if stored
        if (storedLuxuryGiftsValue && !listContainer?.querySelector(`[data-value="${storedLuxuryGiftsValue}"]`)) {
          const input = element.querySelector<HTMLInputElement>(
            `${COLLECTION_SELECTORS.facetInputPrice}[value="${storedLuxuryGiftsValue}"]`
          )
          const label = input?.closest('label')?.textContent?.trim() || storedLuxuryGiftsValue

          const item = document.createElement('div')

          item.className = 'facets__active-filters-item text-overline'
          item.setAttribute('data-active-filters-item', '')
          item.setAttribute('data-value', storedLuxuryGiftsValue)
          item.textContent = label
          const removeLink = document.createElement('a')

          removeLink.href = `${window.location.pathname}?filter.v.price.gte=${storedLuxuryGiftsValue}`
          removeLink.setAttribute('data-active-filters-item-remove-price', '')
          removeLink.setAttribute('role', 'button')
          removeLink.setAttribute('aria-label', `Remove filter ${label}`)
          if (templateIcon) removeLink.appendChild(templateIcon.cloneNode(true))
          item.appendChild(removeLink)
          listContainer?.appendChild(item)
        }
      }

      // Update show more/less functionality after first load
      updateShowMoreLessToggle()
    }

    /**
     * Restore price range checkbox selections after AJAX update
     */
    function restorePriceSelections() {
      // Restore regular price range selections
      if (lastPriceRangeValues.length > 0) {
        lastPriceRangeValues.forEach((val) => {
          const selector = `${COLLECTION_SELECTORS.facetInputPrice}[value="${val}"]`
          const input = element.querySelector<HTMLInputElement>(selector)

          if (input) input.checked = true
        })
      }

      // Restore luxury gifts selection
      if (lastLuxuryGiftsValue) {
        const luxuryGiftsSelector = `${COLLECTION_SELECTORS.facetInputPrice}[value="${lastLuxuryGiftsValue}"]`
        const luxuryGiftsInput = element.querySelector<HTMLInputElement>(luxuryGiftsSelector)

        if (luxuryGiftsInput) luxuryGiftsInput.checked = true
      }

      const filterActiveCountPrice = element?.querySelector<HTMLSpanElement>(
        COLLECTION_SELECTORS.filterActiveCountPrice
      )

      if (filterActiveCountPrice) {
        const totalActiveFilters = lastPriceRangeValues.length + (lastLuxuryGiftsValue ? 1 : 0)

        filterActiveCountPrice.innerHTML = `(${totalActiveFilters})`
      }
    }

    /**
     * Restore active price range filter items after AJAX update
     */
    function restoreActivePriceFilters() {
      const activeFiltersContainer = element.querySelector(COLLECTION_SELECTORS.activeFilters)

      if (!activeFiltersContainer) return
      const listContainer = activeFiltersContainer.querySelector<HTMLDivElement>(COLLECTION_SELECTORS.activeFiltersList)
      const templateIcon = activeFiltersContainer.querySelector(COLLECTION_SELECTORS.activeFiltersItemRemoveIcon)

      // Get current filter count for proper indexing
      const existingFilters = listContainer?.querySelectorAll('[data-active-filters-item]') || []
      let currentIndex = existingFilters.length

      // Restore regular price range filters
      if (lastPriceRangeValues.length > 0) {
        lastPriceRangeValues.forEach((val) => {
          if (listContainer?.querySelector(`[data-value="${val}"]`)) return
          const input = element.querySelector<HTMLInputElement>(
            `${COLLECTION_SELECTORS.facetInputPrice}[value="${val}"]`
          )
          const label = input?.closest('label')?.textContent?.trim() || val
          const item = document.createElement('div')

          currentIndex++
          item.className = 'facets__active-filters-item text-overline'
          item.setAttribute('data-active-filters-item', '')
          item.setAttribute('data-value', val)
          item.setAttribute('data-filter-index', currentIndex.toString())
          item.textContent = label
          const removeLink = document.createElement('a')

          removeLink.href = `${window.location.pathname}?filter.v.price.lte=${val}`
          removeLink.setAttribute('data-active-filters-item-remove-price', '')
          removeLink.setAttribute('role', 'button')
          removeLink.setAttribute('aria-label', `Remove filter ${label}`)
          if (templateIcon) removeLink.appendChild(templateIcon.cloneNode(true))
          item.appendChild(removeLink)
          listContainer?.appendChild(item)
        })
      }

      // Restore luxury gifts filter
      if (lastLuxuryGiftsValue) {
        if (!listContainer?.querySelector(`[data-value="${lastLuxuryGiftsValue}"]`)) {
          const input = element.querySelector<HTMLInputElement>(
            `${COLLECTION_SELECTORS.facetInputPrice}[value="${lastLuxuryGiftsValue}"]`
          )
          const label = input?.closest('label')?.textContent?.trim() || lastLuxuryGiftsValue
          const item = document.createElement('div')

          currentIndex++
          item.className = 'facets__active-filters-item text-overline'
          item.setAttribute('data-active-filters-item', '')
          item.setAttribute('data-value', lastLuxuryGiftsValue)
          item.setAttribute('data-filter-index', currentIndex.toString())
          item.textContent = label
          const removeLink = document.createElement('a')

          removeLink.href = `${window.location.pathname}?filter.v.price.gte=${lastLuxuryGiftsValue}`
          removeLink.setAttribute('data-active-filters-item-remove-price', '')
          removeLink.setAttribute('role', 'button')
          removeLink.setAttribute('aria-label', `Remove filter ${label}`)
          if (templateIcon) removeLink.appendChild(templateIcon.cloneNode(true))
          item.appendChild(removeLink)
          listContainer?.appendChild(item)
        }
      }

      // Update show more/less functionality after restoring filters
      updateShowMoreLessToggle()
    }

    // Core DOM elements
    const facetsForm = element.querySelector<HTMLFormElement>(COLLECTION_SELECTORS.facetsForm)
    const grid = element.querySelector<HTMLElement>(COLLECTION_SELECTORS.grid)
    const facetsSubmit = element.querySelector<HTMLButtonElement>(COLLECTION_SELECTORS.facetsSubmit)

    // Sort and filter controls
    const sortByTrigger = element.querySelector<HTMLDivElement>(COLLECTION_SELECTORS.sortByTrigger)
    const sortByListContainer = element.querySelector<HTMLDivElement>(COLLECTION_SELECTORS.sortByListContainer)
    const sortByValue = element.querySelector<HTMLSpanElement>(COLLECTION_SELECTORS.sortByValue)
    const sortByResultsCount = element.querySelector<HTMLDivElement>(COLLECTION_SELECTORS.sortByResultsCount)

    // Modal controls
    const filterOpenBtn = element.querySelector<HTMLButtonElement>(COLLECTION_SELECTORS.filterOpen)
    const filterCloseBtn = element.querySelector<HTMLButtonElement>(COLLECTION_SELECTORS.filterClose)

    /**
     * Get current pagination links dynamically
     * @returns NodeList of pagination links
     */
    const paginationLinks = () => {
      const currentPagination = element.querySelector(COLLECTION_SELECTORS.pagination)

      return currentPagination ? currentPagination.querySelectorAll(COLLECTION_SELECTORS.paginationLink) : []
    }

    /**
     * Update collection content via AJAX
     * @param url - Target URL to fetch content from
     * @param isFilter - Whether this update is from filtering (affects modal behavior)
     */
    async function updateCollection(url: string, isFilter: boolean = false) {
      // Prevent multiple simultaneous updates
      if (isUpdating) {
        console.warn('Collection update already in progress, skipping...')
        return
      }

      try {
        isUpdating = true
        element.classList.add(COLLECTION_CLASSNAMES.loading)

        const cleanUrl = cleanCollectionUrl(url)
        const html = await fetchPageSection(cleanUrl)

        if (!html || html.trim().length === 0) {
          throw new Error('Empty HTML response')
        }

        const parser = new DOMParser()
        const doc = parser.parseFromString(html, 'text/html')

        if (!doc.body) {
          throw new Error('Invalid HTML document received')
        }

        // Update grid content
        const newGrid = doc.querySelector(COLLECTION_SELECTORS.grid)

        if (newGrid && grid) {
          grid.innerHTML = newGrid.innerHTML
        } else if (isFilter) {
          if (grid) {
            grid.innerHTML =
              '<div class="tw-text-center tw-py-8 text-t2 tw-col-span-2 lg:tw-col-span-4">No products found. Please try different filters.</div>'
          }

          if (sortByResultsCount) {
            sortByResultsCount.innerHTML = '0 results'
          }

          const currentPagination = element.querySelector(COLLECTION_SELECTORS.pagination)

          if (currentPagination) {
            currentPagination.remove()
          }

          return
        }

        // Update pagination - handle all pagination scenarios after filtering
        const newPagination = doc.querySelector(COLLECTION_SELECTORS.pagination)
        const currentPagination = element.querySelector(COLLECTION_SELECTORS.pagination)

        if (currentPagination) {
          if (newPagination) {
            currentPagination.innerHTML = newPagination.innerHTML
          } else {
            currentPagination.remove()
          }
        } else if (newPagination) {
          const insertPoint = grid || element.querySelector('[data-collection-grid]') || element

          insertPoint.insertAdjacentHTML('afterend', newPagination.outerHTML)
        }

        // Update results count
        const newResultsCount = doc.querySelector(COLLECTION_SELECTORS.sortByResultsCount)

        if (newResultsCount && sortByResultsCount) {
          sortByResultsCount.innerHTML = newResultsCount.innerHTML
        }

        // Update active filters display
        const newActiveFilters = doc.querySelector(COLLECTION_SELECTORS.activeFilters)
        const currentActiveFiltersContainer = element.querySelector(COLLECTION_SELECTORS.sortByContainerInner)

        if (currentActiveFiltersContainer) {
          const currentActiveFilters = currentActiveFiltersContainer.querySelector(COLLECTION_SELECTORS.activeFilters)

          if (newActiveFilters && currentActiveFilters) {
            currentActiveFilters.innerHTML = newActiveFilters.innerHTML
          } else if (newActiveFilters && !currentActiveFilters) {
            currentActiveFiltersContainer.appendChild(newActiveFilters.cloneNode(true))
          } else if (!newActiveFilters && currentActiveFilters) {
            currentActiveFilters.remove()
          }
          // Restore active price range filter items
          restoreActivePriceFilters()
        }

        // Update show more/less toggle after restoring filters
        updateShowMoreLessToggle()

        // Update filter active counts by updating entire facets list
        const newFacetsList = doc.querySelector(COLLECTION_SELECTORS.facetsList)
        const currentFacetsList = element.querySelector(COLLECTION_SELECTORS.facetsList)

        if (newFacetsList && currentFacetsList) {
          currentFacetsList.innerHTML = newFacetsList.innerHTML
          restorePriceSelections()
        }

        if (facetsSubmit) {
          facetsSubmit.innerHTML = doc.querySelector(COLLECTION_SELECTORS.facetsSubmit)?.innerHTML || ''
        }

        // Re-attach events after DOM updates
        attachEvents()

        window.history.replaceState({}, '', cleanUrl)

        if (grid) {
          window.scrollTo({ top: grid.offsetTop - 100, behavior: 'smooth' })
        }

        if (isFilter && facetsForm) {
          closeModal()
        }

        element.dispatchEvent(
          new CustomEvent('collection:updated', {
            detail: { url: cleanUrl, isFilter }
          })
        )
      } catch (error) {
        console.error('Collection update error:', error)
        if (isFilter && grid) {
          grid.innerHTML =
            '<div class="tw-text-center tw-py-8 text-t1">No products found. Please try different filters.</div>'
        }
        if (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')) {
          throw error
        }
      } finally {
        isUpdating = false
        element.classList.remove(COLLECTION_CLASSNAMES.loading)
      }
    }

    /**
     * Handle form submission for filtering
     * @param e - Form submit event
     */
    function handleFormSubmit(e: Event) {
      e.preventDefault()

      // Prevent multiple rapid submissions
      if (isUpdating) {
        console.warn('Update in progress, preventing duplicate submission')
        return
      }

      const form = e.currentTarget as HTMLFormElement

      if (!form) {
        return
      }

      const formData = new FormData(form)
      const params = new URLSearchParams()

      // Add current sort_by if exists
      const currentParams = new URLSearchParams(window.location.search)

      if (currentParams.get('sort_by')) {
        params.append('sort_by', currentParams.get('sort_by') as string)
      }

      // Add form data (filters) - exclude mobile sort_by to prevent duplicates
      let hasFilters = false

      // Handle custom price range filters to combine into single parameter
      const priceRangeValues: string[] = []
      let luxuryGiftsValue: string | null = null

      for (const [key, value] of formData.entries()) {
        if (value && value.toString().trim()) {
          if (key === 'sort_by') {
            continue
          }

          // Collect custom price range values for proper concatenation
          if (key === 'filter.v.price.lte') {
            priceRangeValues.push(value.toString())
            hasFilters = true
          } else if (key === 'filter.v.price.gte') {
            luxuryGiftsValue = value.toString()
            params.append(key, value.toString())
            hasFilters = true
          } else {
            params.append(key, value.toString())
            hasFilters = true
          }
        }
      }

      // Combine price range values into single filter.v.price parameter (Shopify format)
      if (priceRangeValues.length > 0) {
        const numericPrices = priceRangeValues.map((v) => Number(v))
        const maxPrice = Math.max(...numericPrices)

        params.append('filter.v.price.lte', String(maxPrice))
      }

      // Store values for later use
      lastPriceRangeValues = priceRangeValues
      lastLuxuryGiftsValue = luxuryGiftsValue
      savePriceRangeValues(lastPriceRangeValues)
      saveLuxuryGiftsValue(lastLuxuryGiftsValue)

      params.set('page', '1')

      let url = window.location.pathname

      if (params.toString()) {
        url += `?${params.toString()}`
      }

      if (window.location.hostname === 'localhost' || window.location.hostname.includes('127.0.0.1')) {
        const debugInfo = {
          formAction: form.action,
          formMethod: form.method,
          hasFilters,
          paramsCount: Array.from(params.entries()).length,
          finalUrl: url
        }

        window.dispatchEvent(new CustomEvent('debug:filter', { detail: debugInfo }))
      }

      updateCollection(url, true)
    }

    // Debounce function to prevent rapid-fire events
    function debounce(func: Function, wait: number) {
      let timeout: NodeJS.Timeout
      return function executedFunction(...args: any[]) {
        const later = () => {
          clearTimeout(timeout)
          // Add safety check to prevent calling function if already updating
          if (!isUpdating) {
            try {
              func(...args)
            } catch (error) {
              console.error('Error in debounced function:', error)
              isUpdating = false // Reset flag on error
            }
          }
        }
        clearTimeout(timeout)
        timeout = setTimeout(later, wait)
      }
    }

    // Debounced version of handleFormSubmit for facet changes
    const debouncedFormSubmit = debounce(handleFormSubmit, 300)

    /**
     * Handle facet input changes (desktop auto-filter)
     * @param e - Input change event
     */
    function handleFacetChange(e: Event) {
      const target = e.target as HTMLInputElement

      // Validate target element
      if (!target || !target.matches) {
        return
      }

      // Handle both regular facet inputs and price range inputs
      const isRegularFacet = target.matches(COLLECTION_SELECTORS.facetInput)
      const isPriceFacet = target.matches(COLLECTION_SELECTORS.facetInputPrice)

      if (!isRegularFacet && !isPriceFacet) return

      // Stop event propagation to prevent bubbling issues
      e.stopPropagation()
      e.stopImmediatePropagation()

      const form = target.closest('form') as HTMLFormElement

      if (!form) return

      // Prevent recursive calls by checking if we're already updating
      if (isUpdating) {
        console.warn('Facet change ignored - update already in progress')
        return
      }

      // Prevent processing the same input multiple times
      if (processingInputs.has(target)) {
        console.warn('Facet change ignored - input already being processed')
        return
      }

      // Prevent rapid successive changes on the same input
      const currentTime = Date.now()
      if (lastChangedInput === target && currentTime - lastChangeTime < 100) {
        console.warn('Facet change ignored - too rapid successive changes')
        return
      }

      // Update tracking variables
      lastChangedInput = target
      lastChangeTime = currentTime
      processingInputs.add(target)

      // Use setTimeout to avoid blocking the UI and potential call stack issues
      setTimeout(() => {
        // Double-check that we're still not updating (in case state changed during timeout)
        if (isUpdating) {
          console.warn('Facet change ignored - update started during timeout')
          processingInputs.delete(target)
          return
        }

        try {
          // Create a proper form submit event directly on the form
          const submitEvent = new Event('submit', { bubbles: true, cancelable: true })
          // Set the form as both target and currentTarget for the event
          Object.defineProperty(submitEvent, 'currentTarget', { 
            value: form, 
            writable: false, 
            configurable: true 
          })
          Object.defineProperty(submitEvent, 'target', { 
            value: form, 
            writable: false, 
            configurable: true 
          })
          debouncedFormSubmit(submitEvent)
        } finally {
          // Always remove from processing set
          processingInputs.delete(target)
        }
      }, 0)
    }

    /**
     * Handle pagination link clicks
     * @param e - Click event on pagination links
     */
    function onPaginationClick(e: Event) {
      e.preventDefault()

      if (isUpdating) {
        console.warn('Pagination ignored - update already in progress')
        return
      }

      const target = (e.target as HTMLElement)?.closest(COLLECTION_SELECTORS.paginationLink) as HTMLAnchorElement

      if (!target?.href) return

      updateCollection(target.href, false)
    }

    /**
     * Handle active filter removal via remove button
     * @param e - Click event on filter remove button
     */
    function handleActiveFilterRemove(e: Event) {
      e.preventDefault()

      if (isUpdating) {
        console.warn('Filter removal ignored - update already in progress')
        return
      }

      // Handle clicks on remove button
      // New structure: <div data-active-filters-item><a data-active-filters-item-remove></a></div>
      const removeButton = e.currentTarget as HTMLAnchorElement

      if (!removeButton?.href) return

      // Active filter removal should trigger collection update with isFilter=true
      updateCollection(removeButton.href, true)
    }

    /**
     * Handle active price filter removal via remove button
     * @param e - Click event on price filter remove button
     */
    function handleActivePriceFilterRemove(e: Event) {
      e.preventDefault()

      if (isUpdating) {
        console.warn('Price filter removal ignored - update already in progress')
        return
      }

      const removeButton = e.currentTarget as HTMLAnchorElement
      const href = removeButton.getAttribute('href')

      if (!href) return

      // Extract the price value to remove from href
      const url = new URL(href, window.location.origin)
      const priceToRemoveLte = url.searchParams.get('filter.v.price.lte')
      const priceToRemoveGte = url.searchParams.get('filter.v.price.gte')

      if (priceToRemoveLte) {
        // Handle regular price range filter removal (lte)
        // Remove this price from lastPriceRangeValues
        lastPriceRangeValues = lastPriceRangeValues.filter((val) => val !== priceToRemoveLte)
        savePriceRangeValues(lastPriceRangeValues)

        // Uncheck the corresponding checkbox
        const checkbox = element.querySelector<HTMLInputElement>(
          `${COLLECTION_SELECTORS.facetInputPrice}[value="${priceToRemoveLte}"]`
        )

        if (checkbox) {
          checkbox.checked = false
        }

        // Build new URL with remaining price ranges
        const currentParams = new URLSearchParams(window.location.search)

        currentParams.delete('filter.v.price.lte')

        if (lastPriceRangeValues.length > 0) {
          // Add back the largest remaining price range
          const numericPrices = lastPriceRangeValues.map((v) => Number(v))
          const maxPrice = Math.max(...numericPrices)

          currentParams.append('filter.v.price.lte', String(maxPrice))
        }

        const newUrl = `${window.location.pathname}?${currentParams.toString()}`

        // Update collection with new URL
        updateCollection(newUrl, true)
      } else if (priceToRemoveGte) {
        // Handle luxury gifts filter removal (gte)
        // Clear luxury gifts value
        lastLuxuryGiftsValue = null
        saveLuxuryGiftsValue(null)

        // Uncheck the corresponding checkbox
        const checkbox = element.querySelector<HTMLInputElement>(
          `${COLLECTION_SELECTORS.facetInputPrice}[value="${priceToRemoveGte}"]`
        )

        if (checkbox) {
          checkbox.checked = false
        }

        // Build new URL without luxury gifts filter
        const currentParams = new URLSearchParams(window.location.search)

        currentParams.delete('filter.v.price.gte')

        const newUrl = `${window.location.pathname}?${currentParams.toString()}`

        // Update collection with new URL
        updateCollection(newUrl, true)

        // Update show more/less toggle after filter removal
        setTimeout(() => updateShowMoreLessToggle(), 100)
      }
    }

    /**
     * Handle clear all filters button click
     * @param e - Click event on clear all button
     */
    function handleClearAllFilters(e: Event) {
      e.preventDefault()

      if (isUpdating) {
        console.warn('Clear all ignored - update already in progress')
        return
      }

      // Handle clear all button clicks
      const clearAllButton = e.currentTarget as HTMLButtonElement | HTMLAnchorElement
      const href = clearAllButton.getAttribute('href')

      if (!href) return

      // Clear all filters should trigger collection update
      updateCollection(href, true)
      clearPriceRangeValues()
      lastLuxuryGiftsValue = null

      // Update show more/less toggle after clearing all filters
      setTimeout(() => updateShowMoreLessToggle(), 100)
    }

    /**
     * Update show more/less toggle visibility and count
     */
    function updateShowMoreLessToggle() {
      const activeFiltersContainer = element.querySelector(COLLECTION_SELECTORS.activeFilters)

      if (!activeFiltersContainer) return

      const filterItems = activeFiltersContainer.querySelectorAll('[data-active-filters-item]')
      const totalFilters = filterItems.length
      const visibleFilterCount = 5

      // Remove existing toggle container first
      const existingToggleContainer = activeFiltersContainer.querySelector(COLLECTION_SELECTORS.activeFiltersToggle)

      existingToggleContainer?.remove()

      if (totalFilters > visibleFilterCount) {
        // Create toggle container
        const toggleContainer = document.createElement('div')

        toggleContainer.className = 'facets__active-filters-toggle'
        toggleContainer.setAttribute('data-active-filters-toggle', '')

        const showMoreButton = document.createElement('button')

        showMoreButton.type = 'button'
        showMoreButton.className = 'facets__active-filters-show-more'
        showMoreButton.setAttribute('data-active-filters-show-more', '')

        const showLessButton = document.createElement('button')

        showLessButton.type = 'button'
        showLessButton.className = 'facets__active-filters-show-less'
        showLessButton.setAttribute('data-active-filters-show-less', '')
        showLessButton.style.display = 'none'

        const hiddenCount = totalFilters - visibleFilterCount

        showMoreButton.innerHTML = `+${hiddenCount}<svg class="facets__active-filters-toggle-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        showLessButton.innerHTML = `SHOW LESS<svg class="facets__active-filters-toggle-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 10L8 6L4 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`

        toggleContainer.appendChild(showMoreButton)
        toggleContainer.appendChild(showLessButton)

        const listContainer = activeFiltersContainer.querySelector(COLLECTION_SELECTORS.activeFiltersList)

        listContainer?.appendChild(toggleContainer)

        // Add event listeners
        showMoreButton.addEventListener('click', handleActiveFiltersToggle)
        showLessButton.addEventListener('click', handleActiveFiltersToggle)
      }
    }

    /**
     * Handle show more/less toggle for active filters
     * @param e - Click event on show more/less button
     */
    function handleActiveFiltersToggle(e: Event) {
      e.preventDefault()
      const button = e.currentTarget as HTMLButtonElement
      const activeFiltersContainer = button.closest('[data-active-filters]') as HTMLElement

      if (!activeFiltersContainer) return

      const showMoreButton = activeFiltersContainer.querySelector(
        COLLECTION_SELECTORS.activeFiltersShowMore
      ) as HTMLButtonElement
      const showLessButton = activeFiltersContainer.querySelector(
        COLLECTION_SELECTORS.activeFiltersShowLess
      ) as HTMLButtonElement

      if (button === showMoreButton) {
        // Show more - expand all filters
        activeFiltersContainer.classList.add('is-expanded')
        showMoreButton.style.display = 'none'
        showLessButton.style.display = 'flex'
      } else if (button === showLessButton) {
        // Show less - collapse to first 5 filters
        activeFiltersContainer.classList.remove('is-expanded')
        showMoreButton.style.display = 'flex'
        showLessButton.style.display = 'none'
      }
    }

    /**
     * Open mobile filter modal
     */
    function openModal() {
      if (!facetsForm) return
      facetsForm.classList.add(COLLECTION_CLASSNAMES.modalOpen)
      facetsForm.setAttribute('aria-hidden', 'false')
      document.body.style.overflow = 'hidden'
    }

    /**
     * Close mobile filter modal
     */
    function closeModal() {
      if (!facetsForm) return
      facetsForm.classList.remove(COLLECTION_CLASSNAMES.modalOpen)
      facetsForm.setAttribute('aria-hidden', 'true')
      document.body.style.overflow = ''
    }

    /**
     * Handle clicks on modal backdrop to close modal
     * @param e - Click event on modal backdrop
     */
    function handleModalBackdropClick(e: Event) {
      if (e.target === facetsForm) {
        closeModal()
      }
    }

    /**
     * Handle sort by dropdown trigger clicks (desktop)
     * @param e - Click event on sort trigger button
     */
    function handleSortByTriggerClick(e: Event) {
      e.preventDefault()
      sortByListContainer?.classList.toggle(COLLECTION_CLASSNAMES.modalOpen)
      sortByTrigger?.classList.toggle(COLLECTION_CLASSNAMES.modalOpen)
    }

    /**
     * Handle sort by option changes (desktop)
     * @param e - Change event on sort inputs
     */
    function handleSortByChange(e: Event) {
      const target = e.target as HTMLInputElement

      if (!target.matches(COLLECTION_SELECTORS.facetSortByInput)) return

      if (isUpdating) {
        console.warn('Sort change ignored - update already in progress')
        return
      }

      const sortValue = target.value

      if (!sortValue) return

      // Build new URL with sort parameter
      const currentParams = new URLSearchParams(window.location.search)

      currentParams.set('sort_by', sortValue)
      currentParams.set('page', '1') // Reset to first page when sorting

      const newUrl = `${window.location.pathname}?${currentParams.toString()}`

      // Update display value immediately for better UX
      if (sortByValue) {
        // Find the option label from collection.sort_options or use value as fallback
        const sortLabel = target.closest('label')?.textContent?.trim() || sortValue

        sortByValue.textContent = sortLabel
      }

      // Close dropdown
      if (sortByListContainer && sortByTrigger && window.innerWidth >= 990) {
        sortByListContainer.classList.remove(COLLECTION_CLASSNAMES.modalOpen)
        sortByTrigger.classList.remove(COLLECTION_CLASSNAMES.modalOpen)
      }

      // Update collection with new sort
      updateCollection(newUrl, false)
    }

    /**
     * Handle mobile filter form submission
     * @param e - Click event on mobile submit button
     */
    function handleMobileSubmit(e: Event) {
      e.preventDefault()

      if (isUpdating) {
        console.warn('Mobile submit ignored - update already in progress')
        return
      }

      const submitBtn = e.currentTarget as HTMLButtonElement
      const form = submitBtn.closest('form') as HTMLFormElement

      if (!form) return

      // Check if mobile sort_by is selected and apply it
      const mobileSortInputs = form.querySelectorAll('input[name="sort_by"]:checked')

      if (mobileSortInputs.length > 0) {
        const mobileSortInput = mobileSortInputs[0] as HTMLInputElement
        const selectedSort = mobileSortInput.value

        // Update current URL params with mobile sort selection
        const currentParams = new URLSearchParams(window.location.search)

        currentParams.set('sort_by', selectedSort)

        // Update desktop sort_by display
        if (sortByValue) {
          const sortLabel = mobileSortInput.closest('label')?.textContent?.trim() || selectedSort

          sortByValue.textContent = sortLabel
        }
      }

      // Mobile filter behavior: explicit submit button click
      // Desktop filter behavior: auto-filter on facet change (handleFacetChange)
      // Both use the same handleFormSubmit logic for consistency
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true })

      Object.defineProperty(submitEvent, 'currentTarget', { value: form })
      Object.defineProperty(submitEvent, 'target', { value: form })

      handleFormSubmit(submitEvent)
    }

    /**
     * Global popup close handler
     * Closes all open popups and dropdowns when clicking outside of them
     * @param e - Click event
     */
    function handleGlobalPopupClose(e: Event) {
      const target = e.target as Element

      if (!target) return

      // Check if click is inside any filter item or sort dropdown
      const isInsideFilterItem = target.closest('[data-filter-item]')
      const isInsideSortDropdown = target.closest('[data-sort-by-list-container]')
      const isInsideSortTrigger = target.closest('[data-sort-by-trigger]')
      const isInsideMobileFilterModal = target.closest('[data-facets-form]')
      const isInsideFilterTrigger = target.closest('[data-facets-filter-trigger]')

      // If click is inside protected areas, don't close anything
      if (isInsideFilterItem || isInsideSortDropdown || isInsideSortTrigger || isInsideFilterTrigger) {
        return
      }

      // Close all open filter items (details elements)
      const openFilterItems = document.querySelectorAll<HTMLDetailsElement>('[data-filter-item][open]')

      openFilterItems.forEach((item) => {
        item.removeAttribute('open')
      })

      // Close all open sort dropdowns
      const openSortDropdowns = document.querySelectorAll<HTMLElement>('[data-sort-by-list-container].is-open')

      openSortDropdowns.forEach((dropdown) => {
        dropdown.classList.remove('is-open')
      })

      // Close sort triggers
      const openSortTriggers = document.querySelectorAll<HTMLElement>('[data-sort-by-trigger].is-open')

      openSortTriggers.forEach((trigger) => {
        trigger.classList.remove('is-open')
      })

      // Close mobile filter modal if clicking outside
      if (!isInsideMobileFilterModal) {
        const openMobileFilterModal = document.querySelector<HTMLElement>('[data-facets-form].is-open')

        if (openMobileFilterModal) {
          openMobileFilterModal.classList.remove('is-open')
          openMobileFilterModal.setAttribute('aria-hidden', 'true')
          document.body.style.overflow = ''
        }
      }
    }

    /**
     * Handles focus events (Tab key navigation).
     *
     * Called via `focusin` on `document`. Runs after DOM updates to
     * account for newly added filter items.
     *
     * @param e - The focus event triggered when an element gains focus
     */
    function handleFocusIn(e: FocusEvent) {
      const openFilterItems = document.querySelectorAll<HTMLDetailsElement>('[data-filter-item]')

      if (!openFilterItems.length) return
      openFilterItems.forEach((item) => {
        if (!(e.target instanceof Node)) return
        if (item.hasAttribute('open') && !item.contains(e.target)) {
          item.removeAttribute('open')
        }
      })
    }

    // Store attached event listeners to prevent memory leaks
    const eventListeners = new Map<Element, Map<string, EventListener>>()

    /**
     * Safe event listener attachment with cleanup tracking
     */
    function safeAddEventListener(element: Element, event: string, handler: EventListener) {
      // Remove existing listener if present
      if (eventListeners.has(element)) {
        const elementListeners = eventListeners.get(element)!
        if (elementListeners.has(event)) {
          element.removeEventListener(event, elementListeners.get(event)!)
        }
      } else {
        eventListeners.set(element, new Map())
      }

      // Add new listener
      element.addEventListener(event, handler)
      eventListeners.get(element)!.set(event, handler)
    }

    /**
     * Remove all tracked event listeners
     */
    function removeAllEventListeners() {
      eventListeners.forEach((elementListeners, element) => {
        elementListeners.forEach((handler, event) => {
          element.removeEventListener(event, handler)
        })
      })
      eventListeners.clear()
    }

    /**
     * Attach all event listeners to DOM elements
     * Called after DOM updates to ensure events work on new content
     */
    function attachEvents() {
      try {
        // Clean up existing tracked event listeners first to prevent accumulation
        removeAllEventListeners()

        // Global popup close handler
        document.removeEventListener('click', handleGlobalPopupClose)
        document.addEventListener('click', handleGlobalPopupClose)

        // Focus (Tab key) events
        document.removeEventListener('focusin', handleFocusIn)
        document.addEventListener('focusin', handleFocusIn)

        // Facets form events
        if (facetsForm) {
          safeAddEventListener(facetsForm, 'submit', handleFormSubmit)
          safeAddEventListener(facetsForm, 'click', handleModalBackdropClick)

          // Attach individual event listeners to facet inputs for better control
          if (window.innerWidth >= 990) {
            // Regular facet inputs
            const facetInputs = facetsForm.querySelectorAll<HTMLInputElement>(COLLECTION_SELECTORS.facetInput)
            facetInputs.forEach((input) => {
              safeAddEventListener(input, 'change', handleFacetChange)
            })

            // Price facet inputs
            const priceFacetInputs = facetsForm.querySelectorAll<HTMLInputElement>(COLLECTION_SELECTORS.facetInputPrice)
            priceFacetInputs.forEach((input) => {
              safeAddEventListener(input, 'change', handleFacetChange)
            })
          }
        }

        // Filter modal controls
        if (filterOpenBtn) {
          safeAddEventListener(filterOpenBtn, 'click', openModal)
        }

        if (filterCloseBtn) {
          safeAddEventListener(filterCloseBtn, 'click', closeModal)
        }

        // Mobile filter submit button - refresh selection each time
        const currentFacetsSubmit = element.querySelector<HTMLButtonElement>(COLLECTION_SELECTORS.facetsSubmit)

        if (currentFacetsSubmit) {
          safeAddEventListener(currentFacetsSubmit, 'click', handleMobileSubmit)
        }

        // Sort by dropdown trigger
        if (sortByTrigger && sortByListContainer) {
          safeAddEventListener(sortByTrigger, 'click', handleSortByTriggerClick)
        }

        // Sort by inputs - refresh selections each time
        const currentSortByInputs = element.querySelectorAll<HTMLInputElement>(COLLECTION_SELECTORS.facetSortByInput)

        currentSortByInputs.forEach((input) => {
          safeAddEventListener(input, 'change', handleSortByChange)
        })

        // Pagination
        paginationLinks().forEach((link) => {
          safeAddEventListener(link, 'click', onPaginationClick)
        })

        // Active filters - refresh selections each time
        const activeFilterRemoveButtons = element.querySelectorAll<HTMLAnchorElement>(
          COLLECTION_SELECTORS.activeFiltersItemRemove
        )
        const activePriceFilterRemoveButtons = element.querySelectorAll<HTMLAnchorElement>(
          COLLECTION_SELECTORS.activeFiltersItemRemovePrice
        )
        const clearAllButton = element.querySelector<HTMLButtonElement | HTMLAnchorElement>(
          COLLECTION_SELECTORS.activeFiltersClearAll
        )

        activeFilterRemoveButtons.forEach((button) => {
          safeAddEventListener(button, 'click', handleActiveFilterRemove)
        })

        activePriceFilterRemoveButtons.forEach((button) => {
          safeAddEventListener(button, 'click', handleActivePriceFilterRemove)
        })

        if (clearAllButton) {
          safeAddEventListener(clearAllButton, 'click', handleClearAllFilters)
        }

        // Active filters show more/less toggle
        const showMoreButtons = element.querySelectorAll<HTMLButtonElement>(COLLECTION_SELECTORS.activeFiltersShowMore)
        const showLessButtons = element.querySelectorAll<HTMLButtonElement>(COLLECTION_SELECTORS.activeFiltersShowLess)

        showMoreButtons.forEach((button) => {
          safeAddEventListener(button, 'click', handleActiveFiltersToggle)
        })

        showLessButtons.forEach((button) => {
          safeAddEventListener(button, 'click', handleActiveFiltersToggle)
        })
      } catch (error) {
        console.error('Error attaching events:', error)
      }
    }

    const cleanupFunctions: Array<() => void> = []

    // Global popup close handler cleanup
    cleanupFunctions.push(() => document.removeEventListener('click', handleGlobalPopupClose))
    cleanupFunctions.push(() => document.removeEventListener('focusin', handleFocusIn))

    // Store cleanup function for tracked event listeners
    cleanupFunctions.push(() => removeAllEventListeners())

    // Store cleanup function for processing inputs set
    cleanupFunctions.push(() => processingInputs.clear())

    // Store cleanup functions on element
    ;(element as MainCollectionElement)._mainCollectionCleanup = cleanupFunctions

    // Initialize component
    attachEvents()
    handleFirstLoad()

    // Re-attach events for dynamically created price filter remove buttons
    setTimeout(() => {
      const dynamicPriceFilterRemoveButtons = element.querySelectorAll<HTMLAnchorElement>(
        COLLECTION_SELECTORS.activeFiltersItemRemovePrice
      )

      dynamicPriceFilterRemoveButtons.forEach((button) => {
        safeAddEventListener(button, 'click', handleActivePriceFilterRemove)
      })
    }, 100)
  },
  onDisconnected(element) {
    const cleanup = (element as MainCollectionElement)._mainCollectionCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => {
        try {
          fn()
        } catch (error) {
          console.error('Error during cleanup:', error)
        }
      })
      delete (element as MainCollectionElement)._mainCollectionCleanup
    }

    // Reset body overflow
    document.body.style.overflow = ''
  }
})

interface MainCollectionElement extends HTMLElement {
  _mainCollectionCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'main-collection': typeof MainCollection
  }
}
