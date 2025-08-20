import { buildComponent } from '#components/base'
import { StepperItemPropsSchema } from './stepper-item.utils'

const ACTIVE_CLASS = 'is-active'

export const StepperItem = buildComponent({
  name: 'stepper-item',
  propsSchema: StepperItemPropsSchema,
  onConnected(component) {
    const buttonEl = getButtonEl(component)

    buttonEl?.addEventListener('click', handleButtonClick)

    document.addEventListener('stepper:change', handleStepperChange)
  },
  onDisconnected(component) {
    const buttonEl = getButtonEl(component)

    buttonEl?.removeEventListener('click', handleButtonClick)

    document.removeEventListener('stepper:change', handleStepperChange)
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'stepper-item': typeof StepperItem
  }
}

function getComponentFromEvent(event: Event) {
  const targetEl = event.target as HTMLElement

  return targetEl ? targetEl.closest<typeof StepperItem>('stepper-item') : null
}

function getButtonEl(component: typeof StepperItem | null) {
  return component ? component.querySelector('[data-stepper-button]') : null
}

function handleButtonClick(event: Event) {
  const component = getComponentFromEvent(event)

  if (!component) return

  const groupId = component.props.groupId
  const step = component.props.step

  component.classList.add(ACTIVE_CLASS)

  document.dispatchEvent(new CustomEvent('stepper:change', { detail: { groupId, step } }))
}

function handleStepperChange(event: CustomEvent) {
  const { groupId, step } = event.detail

  const els = document.querySelectorAll<typeof StepperItem>(`stepper-item[data-group="${groupId}"]`)

  if (!els.length) return

  els.forEach((el) => {
    if (el.props.step !== step) el.classList.remove(ACTIVE_CLASS)
  })
}
