import { buildComponent } from '#components/base'
import { NumberFieldPropsSchema, eventHandlers, updateButtonStates, updateInputValue } from './number-field.utils'

import './number-field.css'

// Component
export const NumberField = buildComponent({
  name: 'number-field',
  propsSchema: NumberFieldPropsSchema,

  onConnected(component) {
    const increaseEl = component.querySelector<HTMLElement>('[data-increase]')
    const decreaseEl = component.querySelector<HTMLElement>('[data-decrease]')
    const inputEl = component.querySelector<HTMLInputElement>('input')

    if (increaseEl) {
      increaseEl.addEventListener('click', eventHandlers.handleIncreaseClick)
    }

    if (decreaseEl) {
      decreaseEl.addEventListener('click', eventHandlers.handleDecreaseClick)
    }

    if (inputEl) {
      inputEl.addEventListener('change', eventHandlers.handleInputChange)
      updateInputValue(component, inputEl)
      updateButtonStates(component)
    }
  },

  onDisconnected(component) {
    const increaseEl = component.querySelector<HTMLElement>('[data-increase]')
    const decreaseEl = component.querySelector<HTMLElement>('[data-decrease]')
    const inputEl = component.querySelector<HTMLInputElement>('input')

    if (increaseEl) {
      increaseEl.removeEventListener('click', eventHandlers.handleIncreaseClick)
    }

    if (decreaseEl) {
      decreaseEl.removeEventListener('click', eventHandlers.handleDecreaseClick)
    }

    if (inputEl) {
      inputEl.removeEventListener('change', eventHandlers.handleInputChange)
    }
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'number-field': typeof NumberField
  }
}
