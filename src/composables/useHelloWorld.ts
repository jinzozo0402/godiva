import { onMounted } from 'vue'

export const useHelloWorld = () => {
  onMounted(() => {
    // eslint-disable-next-line no-console
    console.log('Hello, World')
  })

  return {
    hello: 'Hello World!'
  }
}
