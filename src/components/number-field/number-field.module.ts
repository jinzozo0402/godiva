import { buildComponent } from '#components/base'
import { z } from 'zod'

import './number-field.css'

const NumberFieldPropsSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  value: z.number().default(0)
})

export const NumberField = buildComponent({
  name: 'number-field',
  propsSchema: NumberFieldPropsSchema,
  onConnected(component) {
    const increaseEl = getIncreaseEl(component)
    const decreaseEl = getDecreaseEl(component)
    const inputEl = getInputEl(component)

    inputEl && updateInputValue(component, inputEl)

    increaseEl?.addEventListener('click', handleIncreaseClick)
    decreaseEl?.addEventListener('click', handleDecreaseClick)
    inputEl?.addEventListener('change', handleInputChange)
  },
  onDisconnected(component) {
    const increaseEl = getIncreaseEl(component)
    const decreaseEl = getDecreaseEl(component)
    const inputEl = getInputEl(component)

    increaseEl?.removeEventListener('click', handleIncreaseClick)
    decreaseEl?.removeEventListener('click', handleDecreaseClick)
    inputEl?.removeEventListener('change', handleInputChange)
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'number-field': typeof NumberField
  }
}

function getComponentFromEvent(event: Event) {
  const targetEl = event.target as HTMLElement

  return targetEl ? targetEl.closest<typeof NumberField>('number-field') : null
}

function getIncreaseEl(component: typeof NumberField | null) {
  return component ? component.querySelector('[data-increase]') : null
}

function getDecreaseEl(component: typeof NumberField | null) {
  return component ? component.querySelector('[data-decrease]') : null
}

function getInputEl(component: typeof NumberField | null) {
  return component ? component.querySelector('input') : null
}

function handleIncreaseClick(event: Event) {
  const component = getComponentFromEvent(event)
  const inputEl = getInputEl(component)

  if (!inputEl) return

  const newValue = Number.parseInt(inputEl.value || '0', 10) + 1

  inputEl.value = newValue.toString()

  inputEl.dispatchEvent(new Event('change'))
}

function handleDecreaseClick(event: Event) {
  const component = getComponentFromEvent(event)
  const inputEl = getInputEl(component)

  if (!inputEl) return

  const newValue = Number.parseInt(inputEl.value || '0', 10) - 1

  inputEl.value = newValue.toString()

  inputEl.dispatchEvent(new Event('change'))
}

function handleInputChange(event: Event) {
  const component = getComponentFromEvent(event)
  const inputEl = <HTMLInputElement>event.currentTarget

  if (!component) return

  updateInputValue(component, inputEl)
}

function updateInputValue(component: typeof NumberField, inputEl: HTMLInputElement) {
  const value = Number.parseInt(inputEl.value, 10)
  const min = component.props.min
  const max = component.props.max
  let newValue = value

  if (isNaN(value)) newValue = min || 0
  else {
    newValue = typeof min !== 'undefined' ? Math.max(min, value) : newValue
    newValue = typeof max !== 'undefined' ? Math.min(max, value) : newValue
  }

  inputEl.value = newValue.toString()

  updateButtonStates(component)
}

function updateButtonStates(component: typeof NumberField) {
  const min = component.props.min
  const max = component.props.max
  const increaseEl = getIncreaseEl(component)
  const decreaseEl = getDecreaseEl(component)
  const inputEl = getInputEl(component)

  if (!inputEl) return

  const value = Number.parseInt(inputEl.value, 10)

  if (isNaN(value)) return

  decreaseEl?.toggleAttribute('disabled', typeof min !== 'undefined' && value <= min)
  increaseEl?.toggleAttribute('disabled', typeof max !== 'undefined' && value >= max)
}
