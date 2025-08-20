import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation, Pagination, Thumbs } from 'swiper/modules'
import { PRODUCT_GALLERY_SELECTORS } from './product-gallery.utils'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './product-gallery.css'

export const ProductGallery = buildComponent({
  name: 'product-gallery',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(PRODUCT_GALLERY_SELECTORS.carousel) || null
    const swiperThumbsElement = element.querySelector<HTMLElement>(PRODUCT_GALLERY_SELECTORS.carouselThumbs) || null
    const paginationElement = element.querySelector<HTMLElement>(PRODUCT_GALLERY_SELECTORS.carouselPagination)
    const navigationPrevElement = element.querySelector<HTMLElement>(PRODUCT_GALLERY_SELECTORS.carouselNavigationPrev)
    const navigationNextElement = element.querySelector<HTMLElement>(PRODUCT_GALLERY_SELECTORS.carouselNavigationNext)

    let swiperThumbs: Swiper | undefined
    let swiper: Swiper | undefined

    if (swiperThumbsElement) {
      swiperThumbs = new Swiper(swiperThumbsElement, {
        modules: [A11y],
        spaceBetween: 9,
        slidesPerView: 'auto',
        freeMode: true,
        watchSlidesProgress: true,
        a11y: {
          enabled: true
        }
      })
    }

    if (swiperElement) {
      swiper = new Swiper(swiperElement, {
        modules: [Pagination, Navigation, A11y, Thumbs],
        slidesPerView: 1,
        pagination: {
          el: paginationElement,
          clickable: true
        },
        navigation: {
          nextEl: navigationNextElement,
          prevEl: navigationPrevElement
        },
        a11y: {
          enabled: true
        },
        ...(swiperThumbs && {
          thumbs: {
            swiper: swiperThumbs
          }
        })
      })

      swiperThumbs?.el.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return

        const target = e.target as HTMLElement | null

        if (!target) return

        const slideIndex = target.dataset.slideIndex

        if (!slideIndex) return

        swiper?.slideTo(Number(slideIndex))
        e.preventDefault()
      })
    }

    ;(element as ProductGalleryElement)._productGalleryCleanup = [
      () => {
        swiperThumbs?.destroy(true, true)
        swiper?.destroy(true, true)
      }
    ]
  },
  onDisconnected(element) {
    const cleanup = (element as ProductGalleryElement)._productGalleryCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as ProductGalleryElement)._productGalleryCleanup
    }
  }
})

interface ProductGalleryElement extends HTMLElement {
  _productGalleryCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'product-gallery': typeof ProductGallery
  }
}
