import { buildComponent } from '#components/base'

import 'src/components/pagination/pagination.css'
import { createBlogMediaController } from './main-blog-media.utils'

export const MainBlogMedia = buildComponent({
  name: 'main-blog-media',
  onConnected(element) {
    const mainBlogMedia = element as MainBlogMediaElement

    const controller = createBlogMediaController(element)

    controller.attach()

    mainBlogMedia._mainBlogMediaCleanup = [controller.cleanup]
  },
  onDisconnected(element) {
    const mainBlogMedia = element as MainBlogMediaElement

    mainBlogMedia._mainBlogMediaCleanup?.forEach((cleanup) => cleanup())
    delete mainBlogMedia._mainBlogMediaCleanup
  }
})

interface MainBlogMediaElement extends HTMLElement {
  _mainBlogMediaCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'main-blog-media': typeof MainBlogMedia
  }
}
