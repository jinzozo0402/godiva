import { buildComponent } from '#components/base'
import { MAIN_PRODUCT_SELECTORS, formHandlers, intersectionUtils } from './main-product.utils'

import 'src/components/collapsible/collapsible-item.css'
import 'src/components/variant-picker/variant-picker.css'
import './main-product.css'

// Types
interface MainProductElement extends HTMLElement {
  _mainProductCleanup?: Array<() => void>
}

// Component
export const MainProduct = buildComponent({
  name: 'main-product',

  onConnected(element) {
    const forms = element.querySelectorAll<HTMLFormElement>(MAIN_PRODUCT_SELECTORS.form)
    const stickyWrapper = element.querySelector<HTMLElement>(MAIN_PRODUCT_SELECTORS.stickyWrapper)

    const cleanupFunctions: Array<() => void> = []

    // Setup form event listeners
    forms.forEach((form) => {
      form.addEventListener('submit', formHandlers.handleFormSubmit)
      cleanupFunctions.push(() => {
        form.removeEventListener('submit', formHandlers.handleFormSubmit)
      })
    })

    // Setup sticky observer
    if (stickyWrapper) {
      const stickyObserver = intersectionUtils.createStickyObserver(stickyWrapper)

      stickyObserver.observe(stickyWrapper)

      cleanupFunctions.push(() => {
        stickyObserver.disconnect()
      })
    }

    // Store cleanup functions
    ;(element as MainProductElement)._mainProductCleanup = cleanupFunctions
  },

  onDisconnected(element) {
    const cleanup = (element as MainProductElement)._mainProductCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as MainProductElement)._mainProductCleanup
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'main-product': typeof MainProduct
  }
}
