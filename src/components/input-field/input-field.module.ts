import { buildComponent } from '#components/base'

import './input-field.css'

export const InputField = buildComponent({
  name: 'input-field',
  onConnected(component) {
    const resetButtonEl = getResetEl(component)
    const inputEl = getInputEl(component)

    resetButtonEl?.addEventListener('click', handleResetClick)
    inputEl?.addEventListener('change', handleInputChange)
  },
  onDisconnected(component) {
    const resetButtonEl = getResetEl(component)
    const inputEl = getInputEl(component)

    resetButtonEl?.removeEventListener('click', handleResetClick)
    inputEl?.removeEventListener('change', handleInputChange)
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'input-field': typeof InputField
  }
}

function getComponentFromEvent(event: Event) {
  const targetEl = event.target as HTMLElement

  return targetEl ? targetEl.closest<HTMLElementTagNameMap['input-field']>('input-field') : null
}

function getResetEl(component: HTMLElementTagNameMap['input-field'] | null) {
  return component ? component.querySelector('[data-input-reset]') : null
}

function getInputEl(component: HTMLElementTagNameMap['input-field'] | null) {
  return component ? component.querySelector<HTMLInputElement>('input, textarea') : null
}

function handleResetClick(event: Event) {
  const component = getComponentFromEvent(event)
  const inputEl = component ? getInputEl(component) : null

  if (!inputEl) return

  inputEl.value = ''

  inputEl.dispatchEvent(new Event('change'))

  inputEl.focus()
}

function handleInputChange(event: Event) {
  const inputEl = event.target as HTMLInputElement
  const component = getComponentFromEvent(event)

  if (!component) return

  component.classList.toggle('has-value', !!inputEl.value)
}
