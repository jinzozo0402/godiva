import { buildComponent } from '#components/base'
import { z } from 'zod'
import ExampleCounterVue from './ExampleCounter.vue'
import { DEFAULT_MAX_VALUE, DEFAULT_MIN_VALUE, DEFAULT_TOUCHED_MAX_MESSAGE } from './example-counter.utils'

import './example-counter.css'

const ExampleCounterPropsSchema = z.object({
  title: z.string().optional(),
  minValue: z.number().default(DEFAULT_MIN_VALUE),
  maxValue: z.number().default(DEFAULT_MAX_VALUE),
  touchedMaxMessage: z.string().default(DEFAULT_TOUCHED_MAX_MESSAGE)
})

export type ExampleCounterProps = z.infer<typeof ExampleCounterPropsSchema>

export const ExampleCounter = buildComponent({
  name: 'example-counter',
  propsSchema: ExampleCounterPropsSchema,
  vueComponent: ExampleCounterVue,
  async onConstructed() {
    // You can do something when component is constructed here
    // however, it's recommended to use onConnected instead following MDN recommendation
    // because this won't be run if component re-added to the DOM

    const catFact = await getCatFact()

    // eslint-disable-next-line no-console
    console.log(`😼 A Cat Fact: ${catFact}`)
  },
  onConnected(component) {
    // We can check if vue component or not
    // and do some logic that only applies to non-vue components
    if (component.isVue) return

    const counterInputEl = component.querySelector('input[name="counter"]')

    counterInputEl?.addEventListener('change', (event) => onCounterChange(component, event))
  },
  onDisconnected(component) {
    // Clean up event listeners or other resources
    const counterInputEl = component.querySelector('input[name="counter"]')

    counterInputEl?.removeEventListener('change', (event) => onCounterChange(component, event))
  }
})

declare global {
  interface HTMLElementTagNameMap {
    'example-counter': typeof ExampleCounter
  }
}

function onCounterChange(component: typeof ExampleCounter, event: Event) {
  const target = event.target as HTMLInputElement
  const value = parseInt(target.value)

  if (value < component.props.maxValue) return

  alert(component.props.touchedMaxMessage)
}

type CatFactResponse = {
  fact: string
  length: number
}

// Just an example function that will be run when the component is constructed
async function getCatFact() {
  const response = await fetch('https://catfact.ninja/fact')
  const data = (await response.json()) as CatFactResponse

  return data.fact
}
