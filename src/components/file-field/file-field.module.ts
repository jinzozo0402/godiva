import { buildComponent } from '#components/base'

import './file-field.css'

export const FileField = buildComponent({
  name: 'file-field',
  onConnected(component) {
    const inputEl = getInputEl(component)

    inputEl && updateFileName(component, inputEl)

    inputEl?.addEventListener('change', handleInputChange)
  },
  onDisconnected(component) {
    const inputEl = getInputEl(component)

    inputEl?.removeEventListener('change', handleInputChange)
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'file-field': typeof FileField
  }
}

function getComponentFromEvent(event: Event) {
  const targetEl = event.target as HTMLElement

  return targetEl ? targetEl.closest<typeof FileField>('file-field') : null
}

function getFileNameEl(component: typeof FileField | null) {
  return component ? component.querySelector('[data-file-name]') : null
}

function getInputEl(component: typeof FileField | null) {
  return component ? component.querySelector('input') : null
}

function handleInputChange(event: Event) {
  const component = getComponentFromEvent(event)
  const inputEl = <HTMLInputElement>event.currentTarget

  if (!component) return

  updateFileName(component, inputEl)
}

function updateFileName(component: typeof FileField | null, inputEl: HTMLInputElement) {
  const fileNameEl = getFileNameEl(component)
  const fileName = inputEl.files?.[0]?.name

  if (fileNameEl) {
    const defaultName = fileNameEl.getAttribute('data-file-default-name') || 'No file chosen'

    fileNameEl.innerHTML = fileName || defaultName
  }
}
