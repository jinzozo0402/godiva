import { z } from 'zod'

// Schema
export const NumberFieldPropsSchema = z.object({
  min: z.number().optional(),
  max: z.number().optional(),
  value: z.number().default(0)
})

// Types
export interface NumberFieldElement extends HTMLElement {
  props: z.infer<typeof NumberFieldPropsSchema>
}

export interface QuantityChangedEvent extends CustomEvent {
  detail: {
    itemKey: string
    quantity: number
  }
}

// Utilities
export const numberFieldUtils = {
  getComponentFromEvent(event: Event): NumberFieldElement | null {
    const targetEl = event.target as HTMLElement

    return targetEl?.closest<NumberFieldElement>('number-field') || null
  },

  getIncreaseEl(component: NumberFieldElement | null): HTMLElement | null {
    return component?.querySelector('[data-increase]') || null
  },

  getDecreaseEl(component: NumberFieldElement | null): HTMLElement | null {
    return component?.querySelector('[data-decrease]') || null
  },

  getInputEl(component: NumberFieldElement | null): HTMLInputElement | null {
    return component?.querySelector('input') || null
  },

  parseQuantity(value: string): number {
    return Number.parseInt(value || '0', 10)
  },

  validateQuantity(value: number, min?: number, max?: number): number {
    if (isNaN(value)) return min || 0

    let validatedValue = value

    if (typeof min !== 'undefined') {
      validatedValue = Math.max(min, validatedValue)
    }
    if (typeof max !== 'undefined') {
      validatedValue = Math.min(max, validatedValue)
    }

    return validatedValue
  }
}

// Event handlers
export const eventHandlers = {
  handleIncreaseClick(event: Event): void {
    const component = numberFieldUtils.getComponentFromEvent(event)
    const inputEl = numberFieldUtils.getInputEl(component)

    if (!inputEl) return

    const currentValue = numberFieldUtils.parseQuantity(inputEl.value)
    const newValue = currentValue + 1

    inputEl.value = newValue.toString()
    inputEl.dispatchEvent(new Event('change'))
  },

  handleDecreaseClick(event: Event): void {
    const component = numberFieldUtils.getComponentFromEvent(event)
    const inputEl = numberFieldUtils.getInputEl(component)

    if (!inputEl) return

    const currentValue = numberFieldUtils.parseQuantity(inputEl.value)
    const newValue = currentValue - 1

    inputEl.value = newValue.toString()
    inputEl.dispatchEvent(new Event('change'))
  },

  handleInputChange(event: Event): void {
    const component = numberFieldUtils.getComponentFromEvent(event)
    const inputEl = event.currentTarget as HTMLInputElement

    if (!component) return

    updateInputValue(component, inputEl)

    const isInCartDrawer = component.closest('cart-drawer') !== null || component.closest('main-cart') !== null

    if (isInCartDrawer) {
      dispatchQuantityChangedEvent(component, inputEl)
    }
  }
}

// Core functions
export function updateInputValue(component: NumberFieldElement, inputEl: HTMLInputElement): void {
  const value = numberFieldUtils.parseQuantity(inputEl.value)
  const validatedValue = numberFieldUtils.validateQuantity(value, component.props.min, component.props.max)

  inputEl.value = validatedValue.toString()
  updateButtonStates(component)
}

export function updateButtonStates(component: NumberFieldElement): void {
  const inputEl = numberFieldUtils.getInputEl(component)
  const increaseEl = numberFieldUtils.getIncreaseEl(component)
  const decreaseEl = numberFieldUtils.getDecreaseEl(component)

  if (!inputEl) return

  const value = numberFieldUtils.parseQuantity(inputEl.value)
  const { min, max } = component.props

  if (decreaseEl) {
    decreaseEl.toggleAttribute('disabled', typeof min !== 'undefined' && value <= min)
  }

  if (increaseEl) {
    increaseEl.toggleAttribute('disabled', typeof max !== 'undefined' && value >= max)
  }
}

export function dispatchQuantityChangedEvent(component: NumberFieldElement, inputEl: HTMLInputElement): void {
  const cartItem = component.closest('[data-line-item-key]')
  const itemKey = cartItem?.getAttribute('data-line-item-key')
  const quantity = numberFieldUtils.parseQuantity(inputEl.value)

  if (!itemKey) {
    // eslint-disable-next-line no-console
    console.error('Item key not found for quantity update')

    return
  }

  const quantityChangedEvent = new CustomEvent('quantity:changed', {
    detail: {
      itemKey,
      quantity
    },
    bubbles: true
  }) as QuantityChangedEvent

  component.dispatchEvent(quantityChangedEvent)
}
