import { buildComponent } from '#components/base'

import './main-blog.css'
import {
  BLOG_CLASSES,
  BLOG_SELECTORS,
  debounce,
  getFetchUrl,
  getInitialArticleCount,
  isMobileDevice,
  parseBlogApiResponse,
  shouldShowLoadMore,
  updateArticleCount,
  type BlogFilterState
} from './main-blog.utils'

export const MainBlog = buildComponent({
  name: 'main-blog',
  onConnected(element) {
    const mainBlog = element as MainBlogElement

    // Get DOM elements
    const filterCheckboxes = Array.from(mainBlog.querySelectorAll<HTMLInputElement>(BLOG_SELECTORS.FILTER_ITEM))
    const filterTrigger = mainBlog.querySelector<HTMLButtonElement>(BLOG_SELECTORS.FILTER_TRIGGER)
    const filtersContainer = mainBlog.querySelector<HTMLDivElement>(BLOG_SELECTORS.FILTERS_CONTAINER)
    const filtersSubmit = mainBlog.querySelector<HTMLButtonElement>(BLOG_SELECTORS.FILTERS_SUBMIT)
    const filtersCloseBtn = mainBlog.querySelector<HTMLButtonElement>(BLOG_SELECTORS.FILTERS_CLOSE_BTN)
    const articlesContainer = mainBlog.querySelector<HTMLDivElement>(BLOG_SELECTORS.ARTICLES)
    const loadMoreBtn = mainBlog.querySelector<HTMLButtonElement>(BLOG_SELECTORS.LOAD_MORE_BTN)
    const filterItemContainers = Array.from(
      mainBlog.querySelectorAll<HTMLDetailsElement>(BLOG_SELECTORS.FILTER_ITEM_CONTAINER)
    )

    // Initialize state
    const initialTotalArticles = getInitialArticleCount(mainBlog)
    const initialLoadedArticles = articlesContainer?.children.length ?? 0

    const filterState: BlogFilterState = {
      currentPage: 1,
      activeFilters: [],
      isLoading: false,
      hasMorePages: true,
      totalArticles: initialTotalArticles,
      loadedArticles: initialLoadedArticles
    }

    const cleanupFns: Array<() => void> = []

    // Helper functions
    const toggleFilters = (isOpen: boolean) => {
      if (filtersContainer) {
        filtersContainer.classList.toggle(BLOG_CLASSES.isOpen, isOpen)
      }
    }

    const updateLoadMoreVisibility = () => {
      if (loadMoreBtn) {
        const shouldShow = shouldShowLoadMore(filterState)

        loadMoreBtn.classList.toggle(BLOG_CLASSES.isHidden, !shouldShow)
      }
    }

    const setLoadingState = (isLoading: boolean) => {
      filterState.isLoading = isLoading
      loadMoreBtn?.classList.toggle(BLOG_CLASSES.isLoading, isLoading)
    }

    const updateFilterState = () => {
      const checkedFilters = filterCheckboxes.filter((checkbox) => checkbox.checked)

      filterState.activeFilters = checkedFilters.map((checkbox) => checkbox.value)
    }

    // Event handlers
    const handleFilterTriggerClick = () => toggleFilters(true)
    const handleCloseClick = () => toggleFilters(false)

    const handleOutsideClick = (event: Event) => {
      if (!isMobileDevice()) {
        const target = event.target as Element

        filterItemContainers.forEach((container) => {
          if (!container.contains(target)) {
            container.removeAttribute('open')
          }
        })
      }
    }

    const openFilterItemsOnMobile = () => {
      filterItemContainers.forEach((section) => {
        if (isMobileDevice()) {
          section.open = true
        } else {
          section.removeAttribute('open')
        }
      })
    }

    const fetchArticles = async (options: { reset?: boolean; append?: boolean } = {}) => {
      if (filterState.isLoading) return

      setLoadingState(true)

      try {
        // Determine page number
        if (options.reset) {
          filterState.currentPage = 1
        } else if (options.append) {
          filterState.currentPage++
        }

        const response = await fetch(getFetchUrl(filterState))

        if (!response.ok) throw new Error('Network response was not ok')

        const apiResponse = parseBlogApiResponse(await response.text())

        if (!apiResponse) throw new Error('Failed to parse API response')

        // Update DOM and state
        if (articlesContainer) {
          if (options.reset) {
            articlesContainer.innerHTML = apiResponse.html
            filterState.loadedArticles = apiResponse.loaded_articles
            filterState.totalArticles = apiResponse.total

            // Update count display only when filtering
            if (filterState.activeFilters.length > 0) {
              updateArticleCount(mainBlog, apiResponse.total)
            } else {
              filterState.totalArticles = initialTotalArticles
              updateArticleCount(mainBlog, initialTotalArticles)
            }
          } else if (options.append) {
            articlesContainer.insertAdjacentHTML('beforeend', apiResponse.html)
            filterState.loadedArticles += apiResponse.loaded_articles
          }
        }

        // Update state and UI
        filterState.hasMorePages = apiResponse.has_more_pages
        updateLoadMoreVisibility()

        // Close mobile filters
        if (isMobileDevice()) {
          toggleFilters(false)
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Error fetching articles:', error)
      } finally {
        setLoadingState(false)
      }
    }

    const handleFilterChange = debounce(() => {
      updateFilterState()
      fetchArticles({ reset: true })
    }, 300)

    const handleSubmitClick = () => {
      updateFilterState()
      fetchArticles({ reset: true })
    }

    const handleLoadMoreClick = () => {
      if (!filterState.isLoading && filterState.hasMorePages) {
        fetchArticles({ append: true })
      }
    }

    // Set up event listeners
    filterTrigger?.addEventListener('click', handleFilterTriggerClick)
    filtersCloseBtn?.addEventListener('click', handleCloseClick)
    document.addEventListener('click', handleOutsideClick)
    openFilterItemsOnMobile()
    window.addEventListener('resize', openFilterItemsOnMobile)

    // Filter listeners based on device
    filterCheckboxes.forEach((checkbox) => {
      if (!isMobileDevice()) {
        checkbox.addEventListener('change', handleFilterChange)
        cleanupFns.push(() => checkbox.removeEventListener('change', handleFilterChange))
      }
    })

    // Mobile-only submit
    if (filtersSubmit && isMobileDevice()) {
      filtersSubmit.addEventListener('click', handleSubmitClick)
      cleanupFns.push(() => filtersSubmit.removeEventListener('click', handleSubmitClick))
    }

    // Load more functionality
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', handleLoadMoreClick)
      cleanupFns.push(() => loadMoreBtn.removeEventListener('click', handleLoadMoreClick))
      updateLoadMoreVisibility()
    }

    // Store cleanup functions
    cleanupFns.push(
      () => filterTrigger?.removeEventListener('click', handleFilterTriggerClick),
      () => filtersCloseBtn?.removeEventListener('click', handleCloseClick),
      () => document.removeEventListener('click', handleOutsideClick),
      () => window.removeEventListener('resize', openFilterItemsOnMobile)
    )

    mainBlog._mainBlogCleanup = cleanupFns
  },

  onDisconnected(element) {
    const mainBlog = element as MainBlogElement

    mainBlog._mainBlogCleanup?.forEach((cleanup) => cleanup())
    mainBlog._mainBlogCleanup = undefined
  }
})

interface MainBlogElement extends HTMLElement {
  _mainBlogCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'main-blog': typeof MainBlog
  }
}
