import { buildComponent } from '#components/base'

import { STAT_SIMPLE_CLASSES, STAT_SIMPLE_SELECTORS } from './stat-simple.utils'

import './stat-simple.css'

export const StatSimple = buildComponent({
  name: 'stat-simple',
  onConnected(element) {
    statFunction(element)
  },
  onDisconnected(element) {
    const cleanup = (element as StatSimpleElement).cleanupFunctions

    if (cleanup) {
      cleanup.forEach((fn: () => void) => fn())
      delete (element as StatSimpleElement).cleanupFunctions
    }
  }
})

function statFunction(element: HTMLElement) {
  const statItemElements = element.querySelectorAll<HTMLElement>(STAT_SIMPLE_SELECTORS.statItem)

  if (!statItemElements.length) return

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const item = entry.target as HTMLElement
          const numberCountElement = item.querySelector<HTMLElement>(STAT_SIMPLE_SELECTORS.statAnimatedNumber)
          const statValue = parseFloat(item.getAttribute('data-stat-value') || '0')

          item.classList.add(STAT_SIMPLE_CLASSES.isActive)

          if (numberCountElement) {
            const cleanupAnimate = animateNumber(numberCountElement, statValue, 2000)

            ;(element as StatSimpleElement).cleanupFunctions?.push(cleanupAnimate)
          }

          obs.unobserve(item)
        }
      })
    },
    {
      threshold: 0.3
    }
  )

  statItemElements.forEach((item) => observer.observe(item))
  ;(element as StatSimpleElement).cleanupFunctions = [
    ...((element as StatSimpleElement).cleanupFunctions || []),
    () => observer.disconnect()
  ]
}

function animateNumber(el: HTMLElement, value: number, duration = 2000): () => void {
  let startTime: number | null = null
  let rafId: number

  function step(timestamp: number) {
    if (!startTime) startTime = timestamp
    const progress = Math.min((timestamp - startTime) / duration, 1)
    const currentValue = Math.floor(progress * value)

    el.textContent = currentValue.toString()

    if (progress < 1) {
      rafId = requestAnimationFrame(step)
    }
  }

  rafId = requestAnimationFrame(step)

  return () => {
    cancelAnimationFrame(rafId)
  }
}

interface StatSimpleElement extends HTMLElement {
  cleanupFunctions?: Array<() => void>
}

// Global type declarations
declare global {
  interface HTMLElementTagNameMap {
    'stat-simple': typeof StatSimple
  }
}
