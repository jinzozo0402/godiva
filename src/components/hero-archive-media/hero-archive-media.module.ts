import { buildComponent } from '#components/base'

import { handleClickOutside, handleEscapeKey } from '#components/header/header.utils'
import { isMobileDevice } from '#libs/common'
import './hero-archive-media.css'
import { HERO_ARCHIVE_MEDIA_CLASSES as C, HERO_ARCHIVE_MEDIA_SELECTORS as S } from './hero-archive-media.utils'

export const HeroArchiveMedia = buildComponent({
  name: 'hero-archive-media',
  onConnected(element) {
    const cleanupFunctions: Array<() => void> = []

    const navEl = element.querySelector<HTMLUListElement>(S.nav)
    const navTitleEl = element.querySelector<HTMLAnchorElement>(S.navTitle)

    // Guard: required elements
    if (!navEl || !navTitleEl || !isMobileDevice()) {
      return
    }

    const nav = navEl
    const navTitle = navTitleEl

    function closeDropdown() {
      nav.classList.remove(C.isOpen)
      navTitle.setAttribute('aria-expanded', 'false')
    }

    function toggleDropdown(e?: Event) {
      if (e) e.preventDefault()
      const willOpen = !nav.classList.contains(C.isOpen)

      if (willOpen) {
        nav.classList.add(C.isOpen)
        navTitle.setAttribute('aria-expanded', 'true')
      } else {
        closeDropdown()
      }
    }

    // Toggle on mobile title click
    const handleToggle = (e: Event) => toggleDropdown(e)

    navTitle.addEventListener('click', handleToggle)
    cleanupFunctions.push(() => navTitle.removeEventListener('click', handleToggle))

    // Close on click outside
    const outsideCleanup = handleClickOutside(element, () => {
      if (nav.classList.contains(C.isOpen)) closeDropdown()
    })

    cleanupFunctions.push(outsideCleanup)

    // Close on Escape
    const escapeCleanup = handleEscapeKey(() => {
      if (nav.classList.contains(C.isOpen)) closeDropdown()
    })

    cleanupFunctions.push(escapeCleanup)

    // Sync state on resize (ensure closed when moving to desktop)
    const handleResize = () => {
      if (!isMobileDevice()) {
        closeDropdown()
      }
    }

    window.addEventListener('resize', handleResize)
    cleanupFunctions.push(() => window.removeEventListener('resize', handleResize))
    ;(element as HeroArchiveMediaElement)._heroArchiveMediaCleanup = cleanupFunctions
  },
  onDisconnected(element) {
    const heroArchiveMedia = element as HeroArchiveMediaElement

    heroArchiveMedia._heroArchiveMediaCleanup?.forEach((fn) => fn())
    heroArchiveMedia._heroArchiveMediaCleanup = undefined
  }
})

interface HeroArchiveMediaElement extends HTMLElement {
  _heroArchiveMediaCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'hero-archive-media': HeroArchiveMediaElement
  }
}
