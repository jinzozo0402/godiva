import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, EffectFade, Navigation, Pagination } from 'swiper/modules'
import { TAB_TIMELINE_CLASSES, TAB_TIMELINE_SELECTORS } from './tab-timeline.utils'

import 'swiper/css'
import 'swiper/css/effect-fade'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './tab-timeline.css'

export const TabTimeline = buildComponent({
  name: 'tab-timeline',
  onConnected(element) {
    const swiperElement = element.querySelector<HTMLElement>(TAB_TIMELINE_SELECTORS.swiper)
    const paginationElement = element.querySelector<HTMLElement>(TAB_TIMELINE_SELECTORS.pagination)

    if (swiperElement && paginationElement) {
      const swiper = new Swiper(swiperElement, {
        modules: [Pagination, Navigation, A11y, EffectFade],
        slidesPerView: 1,
        effect: 'fade',
        pagination: {
          el: paginationElement,
          clickable: true
        },
        a11y: {
          enabled: true
        },
        autoHeight: true,
        on: {
          init: () => {
            requestAnimationFrame(() => {
              handleNavigation(element, swiper)
              handleCategory(element, swiper)
            })
          },
          slideChangeTransitionStart: () => {
            handleCategory(element, swiper)
          }
        }
      })

      ;(element as tabTimelineElement)._tabTimelineCleanup = [
        () => {
          swiper.destroy(true, true)
        }
      ]
    }
  },
  onDisconnected(element) {
    const cleanup = (element as tabTimelineElement)._tabTimelineCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as tabTimelineElement)._tabTimelineCleanup
    }
  }
})

function handleNavigation(element: HTMLElement, swiper: InstanceType<typeof Swiper>) {
  const navigationPrevElements = element.querySelectorAll<HTMLElement>(TAB_TIMELINE_SELECTORS.navigationPrev)
  const navigationNextElements = element.querySelectorAll<HTMLElement>(TAB_TIMELINE_SELECTORS.navigationNext)

  if (navigationPrevElements) {
    navigationPrevElements.forEach((btn) => {
      btn.addEventListener('click', () => swiper.slidePrev())
    })
  }

  if (navigationNextElements) {
    navigationNextElements.forEach((btn) => {
      btn.addEventListener('click', () => swiper.slideNext())
    })
  }
}

function handleCategory(element: HTMLElement, swiper: InstanceType<typeof Swiper>) {
  const categoryItemElements = element.querySelectorAll<HTMLElement>(TAB_TIMELINE_SELECTORS.categoryItem)
  const activeIndex = swiper.activeIndex

  if (!categoryItemElements.length) return
  categoryItemElements.forEach((item, index) => {
    item.classList.remove(TAB_TIMELINE_CLASSES.isActive)
    item.addEventListener('click', () => swiper.slideTo(index))
  })

  categoryItemElements[activeIndex]?.classList.add(TAB_TIMELINE_CLASSES.isActive)
}

interface tabTimelineElement extends HTMLElement {
  _tabTimelineCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'tab-timeline': typeof TabTimeline
  }
}
