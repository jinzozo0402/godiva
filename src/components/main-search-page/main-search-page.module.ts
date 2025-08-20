/**
 * Main Search Page logic module
 * Handles search page functionality including tabs, product rendering, and pagination
 */
import { buildComponent } from '#components/base'
import './main-search-page.css'
import { setupLoadMore, setupTabSwitching } from './main-search-page.utils'

function setupMainSearchPage(element: HTMLElement): void {
  setupTabSwitching(element)
  setupLoadMore()
}

export const MainSearchPage = buildComponent({
  name: 'main-search-page',
  onConnected(element) {
    setupMainSearchPage(element)
  }
})
