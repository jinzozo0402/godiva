import { buildComponent } from '#components/base'
import { MAIN_PRODUCT_SELECTORS } from './main-product.utils'

import 'src/components/collapsible/collapsible-item.css'
import 'src/components/variant-picker/variant-picker.css'
import './main-product.css'

export const MainProduct = buildComponent({
  name: 'main-product',
  onConnected(element) {
    const mainForm = element.querySelector<HTMLFormElement>(MAIN_PRODUCT_SELECTORS.form)
    const stickyForm = element.querySelector<HTMLFormElement>(MAIN_PRODUCT_SELECTORS.stickyAtcForm)
    const stickyWrapper = element.querySelector<HTMLElement>(MAIN_PRODUCT_SELECTORS.stickyAtcWrapper)

    function ajaxAddToCart(
      form: HTMLFormElement,
      onSuccess?: (data: unknown) => void,
      onError?: (err: unknown) => void
    ) {
      const formData = new FormData(form)

      fetch('/cart/add.js', {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData
      })
        .then((res) => res.json())
        .then((data) => {
          if (
            typeof data === 'object' &&
            data !== null &&
            'status' in data &&
            typeof (data as { status?: unknown }).status === 'number' &&
            (data as { status: number }).status !== 200
          ) {
            throw data
          }
          if (typeof onSuccess === 'function') onSuccess(data)
        })
        .catch((err) => {
          if (typeof onError === 'function') onError(err)
        })
    }

    function handleFormSubmit(e: Event) {
      e.preventDefault()
      e.stopPropagation()
      const form = e.currentTarget as HTMLFormElement

      ajaxAddToCart(
        form,
        (data) => {
          const event = new CustomEvent('product:added', { detail: data })

          window.dispatchEvent(event)
        },
        (err) => {
          alert(`Add to cart failed! ${err}`)
        }
      )
    }

    const cleanupFns: Array<() => void> = []

    if (mainForm) {
      mainForm.addEventListener('submit', handleFormSubmit)
      cleanupFns.push(() => mainForm.removeEventListener('submit', handleFormSubmit))
    }
    if (stickyForm) {
      stickyForm.addEventListener('submit', handleFormSubmit)
      cleanupFns.push(() => stickyForm.removeEventListener('submit', handleFormSubmit))
    }

    let observer: IntersectionObserver | null = null

    if (mainForm && stickyWrapper) {
      observer = new window.IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top >= 0) {
              stickyWrapper.style.display = 'none'
            } else {
              stickyWrapper.style.display = 'block'
            }
          })
        },
        { threshold: 0 }
      )
      observer.observe(mainForm)
      cleanupFns.push(() => observer && observer.disconnect())
    }

    ;(element as MainProductElement)._mainProductCleanup = cleanupFns
  },
  onDisconnected(element) {
    const cleanup = (element as MainProductElement)._mainProductCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as MainProductElement)._mainProductCleanup
    }
  }
})

interface MainProductElement extends HTMLElement {
  _mainProductCleanup?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'main-product': typeof MainProduct
  }
}
