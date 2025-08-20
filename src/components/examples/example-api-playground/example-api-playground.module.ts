import { buildComponent } from '#components/base'
import ExampleApiPlaygroundVue from './ExampleApiPlayground.vue'

export const ExampleApiPlayground = buildComponent({
  name: 'example-api-playground',
  vueComponent: ExampleApiPlaygroundVue
})

declare global {
  interface HTMLElementTagNameMap {
    'example-api-playground': typeof ExampleApiPlayground
  }
}
