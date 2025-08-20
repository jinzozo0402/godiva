import { fetchPageSection } from '#components/main-collection/main-collection.utils'

export const MAIN_BLOG_MEDIA_SELECTORS = {
  ARTICLES: '[data-articles]',
  PAGINATION: '[data-pagination]',
  PAGINATION_LINK: '[data-pagination-link]'
} as const

export const MAIN_BLOG_MEDIA_CLASSNAMES = {
  loading: 'is-loading'
} as const

export interface BlogMediaController {
  attach(): void
  cleanup(): void
  updatePage(url: string): Promise<void>
}

export function createBlogMediaController(element: HTMLElement): BlogMediaController {
  const getArticlesContainer = () => element.querySelector<HTMLElement>(MAIN_BLOG_MEDIA_SELECTORS.ARTICLES)
  const getPagination = () => element.querySelector<HTMLElement>(MAIN_BLOG_MEDIA_SELECTORS.PAGINATION)

  const paginationLinks = () => {
    const currentPagination = getPagination()

    return currentPagination
      ? currentPagination.querySelectorAll<HTMLAnchorElement>(MAIN_BLOG_MEDIA_SELECTORS.PAGINATION_LINK)
      : []
  }

  let cleanupFns: Array<() => void> = []

  async function updatePage(url: string): Promise<void> {
    try {
      element.classList.add(MAIN_BLOG_MEDIA_CLASSNAMES.loading)

      const html = await fetchPageSection(url)

      if (!html || html.trim().length === 0) throw new Error('Empty HTML response')

      const parser = new DOMParser()
      const doc = parser.parseFromString(html, 'text/html')

      if (!doc.body) throw new Error('Invalid HTML document received')

      const newArticlesContainer = doc.querySelector<HTMLElement>(MAIN_BLOG_MEDIA_SELECTORS.ARTICLES)
      const newPagination = doc.querySelector<HTMLElement>(MAIN_BLOG_MEDIA_SELECTORS.PAGINATION)

      const currentArticlesContainer = getArticlesContainer()
      const currentPagination = getPagination()

      if (newArticlesContainer && currentArticlesContainer) {
        currentArticlesContainer.innerHTML = newArticlesContainer.innerHTML
      }

      if (currentPagination) {
        if (newPagination) {
          currentPagination.innerHTML = newPagination.innerHTML
        } else {
          currentPagination.remove()
        }
      } else if (newPagination) {
        const insertAfter = getArticlesContainer() || element

        insertAfter.insertAdjacentHTML('afterend', newPagination.outerHTML)
      }

      attach()

      window.history.replaceState({}, '', url)

      const articles = getArticlesContainer()

      if (articles) {
        window.scrollTo({ top: (articles as HTMLElement).offsetTop - 100, behavior: 'smooth' })
      }

      element.dispatchEvent(
        new CustomEvent('blog-media:updated', {
          detail: { url }
        })
      )
    } finally {
      element.classList.remove(MAIN_BLOG_MEDIA_CLASSNAMES.loading)
    }
  }

  function onPaginationClick(e: Event) {
    e.preventDefault()
    const target = (e.target as HTMLElement)?.closest(MAIN_BLOG_MEDIA_SELECTORS.PAGINATION_LINK) as HTMLAnchorElement

    if (!target?.href) return
    updatePage(target.href)
  }

  function attach(): void {
    cleanup()

    paginationLinks().forEach((link) => {
      link.addEventListener('click', onPaginationClick)
      cleanupFns.push(() => link.removeEventListener('click', onPaginationClick))
    })
  }

  function cleanup(): void {
    cleanupFns.forEach((fn) => fn())
    cleanupFns = []
  }

  return { attach, cleanup, updatePage }
}
