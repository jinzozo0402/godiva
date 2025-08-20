import { buildComponent } from '#components/base'
import './accordion-side-image.css'
import { ACCORDION_SIDE_IMAGE_CLASSES as C, ACCORDION_SIDE_IMAGE_SELECTORS as S } from './accordion-side-image.utils'

interface AccordionSideImageElement extends HTMLElement {
  _accordionSideImageCleanup?: Array<() => void>
}

export const AccordionSideImage = buildComponent({
  name: 'accordion-side-image',
  onConnected(element) {
    const el = element as AccordionSideImageElement
    const contentList = el.querySelector(S.contentList)
    const contentItems = el.querySelectorAll<HTMLLIElement>(S.contentItem)
    const imageItems = el.querySelectorAll<HTMLLIElement>(S.imageItem)

    if (!contentList || contentItems.length === 0) return

    // Set ARIA roles for SEO/Accessibility
    contentList.setAttribute('role', 'tablist')
    contentItems.forEach((item, idx) => {
      const title = item.querySelector<HTMLElement>(S.contentTitle)
      const content = item.querySelector<HTMLElement>(S.contentContent)

      if (title && content) {
        title.setAttribute('role', 'tab')
        title.setAttribute('tabindex', idx === 0 ? '0' : '-1')
        title.setAttribute('aria-selected', idx === 0 ? 'true' : 'false')
        title.setAttribute('aria-controls', `accordion-panel-${idx}`)
        title.setAttribute('id', `accordion-tab-${idx}`)
        content.setAttribute('role', 'tabpanel')
        content.setAttribute('id', `accordion-panel-${idx}`)
        content.setAttribute('aria-labelledby', `accordion-tab-${idx}`)
      }
      item.setAttribute('data-accordion-index', String(idx))
      item.classList.toggle(C.active, idx === 0)
    })
    imageItems.forEach((img, idx) => {
      img.setAttribute('data-accordion-image-index', String(idx))
      img.classList.toggle(C.activeImage, idx === 0)
    })

    function openAccordion(idx: number) {
      contentItems.forEach((li, i) => {
        const t = li.querySelector<HTMLElement>(S.contentTitle)
        const c = li.querySelector<HTMLElement>(S.contentContent)
        const isActive = i === idx

        li.classList.toggle(C.active, isActive)
        if (t && c) {
          t.setAttribute('aria-selected', isActive ? 'true' : 'false')
          t.setAttribute('tabindex', isActive ? '0' : '-1')
          c.setAttribute('aria-hidden', isActive ? 'false' : 'true')
          c.setAttribute('hidden', isActive ? 'false' : 'true')
        }
      })
      imageItems.forEach((img, i) => {
        img.classList.toggle(C.activeImage, i === idx)
      })
    }

    function handleAccordionClick(e: Event) {
      const target = e.target as HTMLElement
      const title = target.closest(S.contentTitle) as HTMLElement | null

      if (!title) return
      const item = title.closest('li') as HTMLLIElement | null

      if (!item) return
      const idx = Number(item.getAttribute('data-accordion-index'))

      openAccordion(idx)
    }
    contentList.addEventListener('click', handleAccordionClick)

    const handleKeydown = (e: Event) => {
      const event = e as KeyboardEvent
      const activeIdx = Array.from(contentItems).findIndex((li) => li.classList.contains(C.active))

      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
        event.preventDefault()
        if (contentItems.length > 0) {
          const nextIdx = (activeIdx + 1) % contentItems.length

          openAccordion(nextIdx)
          const nextTitle = contentItems[nextIdx]?.querySelector<HTMLElement>(S.contentTitle)

          if (nextTitle) nextTitle.focus()
        }
      } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
        event.preventDefault()
        if (contentItems.length > 0) {
          const prevIdx = (activeIdx - 1 + contentItems.length) % contentItems.length

          openAccordion(prevIdx)
          const prevTitle = contentItems[prevIdx]?.querySelector<HTMLElement>(S.contentTitle)

          if (prevTitle) prevTitle.focus()
        }
      }
    }

    contentList.addEventListener('keydown', handleKeydown)
    el._accordionSideImageCleanup = [
      () => contentList.removeEventListener('click', handleAccordionClick),
      () => contentList.removeEventListener('keydown', handleKeydown)
    ]
  },
  onDisconnected(element) {
    const el = element as AccordionSideImageElement
    const cleanups = el._accordionSideImageCleanup

    if (Array.isArray(cleanups)) {
      cleanups.forEach((fn) => fn())
      el._accordionSideImageCleanup = []
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'accordion-side-image': AccordionSideImageElement
  }
}
