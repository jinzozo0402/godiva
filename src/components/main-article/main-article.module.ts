import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Navigation } from 'swiper/modules'

import 'swiper/css'
import 'swiper/css/navigation'
import 'swiper/css/pagination'
import './main-article.css'
import { MAIN_ARTICLE_SELECTORS } from './main-article.utils'

export const MainArticle = buildComponent({
  name: 'main-article',
  onConnected(element) {
    const imageSliderElement = element.querySelector<HTMLElement>(MAIN_ARTICLE_SELECTORS.imageSlider)

    if (imageSliderElement) {
      const swiper = new Swiper(imageSliderElement, {
        modules: [Navigation, A11y],
        slidesPerView: 1,
        navigation: {
          nextEl: element.querySelector<HTMLElement>(MAIN_ARTICLE_SELECTORS.imageSliderNavigationNext),
          prevEl: element.querySelector<HTMLElement>(MAIN_ARTICLE_SELECTORS.imageSliderNavigationPrev)
        }
      })

      ;(element as MainArticleElement)._mainArticleCleanup = [
        () => {
          swiper.destroy(true, true)
        }
      ]
    }
  },
  onDisconnected(element) {
    const cleanup = (element as MainArticleElement)._mainArticleCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as MainArticleElement)._mainArticleCleanup
    }
  }
})

interface MainArticleElement extends HTMLElement {
  _mainArticleCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'main-article': typeof MainArticle
  }
}
