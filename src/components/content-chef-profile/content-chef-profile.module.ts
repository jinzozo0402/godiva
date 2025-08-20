import { buildComponent } from '#components/base'
import Swiper from 'swiper'
import { A11y, Autoplay, EffectFade } from 'swiper/modules'
import { ContentChefProfilePropsSchema } from './content-chef-profile.schema'
import { CONTTENT_CHEF_PROFILLE_SELECTORS } from './content-chef-profile.utils'

import 'swiper/css'
import 'swiper/css/effect-fade'
import './content-chef-profile.css'

export const ContentChefProfile = buildComponent({
  name: 'content-chef-profile',
  propsSchema: ContentChefProfilePropsSchema,
  onConnected(element) {
    if (!element.props) {
      return
    }
    const { speed } = element.props
    const swiperElement = element.querySelector<HTMLElement>(CONTTENT_CHEF_PROFILLE_SELECTORS.swiper)

    if (!swiperElement) return

    const swiper = new Swiper(swiperElement, {
      modules: [A11y, Autoplay, EffectFade],
      slidesPerView: 1,
      spaceBetween: 0,
      loop: true,
      effect: 'fade',
      speed: 500,
      autoplay: {
        delay: speed,
        disableOnInteraction: false
      },
      breakpoints: {
        990: {
          slidesPerView: 4,
          autoplay: false,
          effect: 'slide'
        }
      }
    })

    ;(element as ContentChefProfileElement)._contentChefProfileCleanup = [
      () => {
        swiper.destroy(true, true)
      }
    ]
  },
  onDisconnected(element) {
    const cleanup = (element as ContentChefProfileElement)._contentChefProfileCleanup

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as ContentChefProfileElement)._contentChefProfileCleanup
    }
  }
})

interface ContentChefProfileElement extends HTMLElement {
  _contentChefProfileCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'content-chef-profile': typeof ContentChefProfile
  }
}
