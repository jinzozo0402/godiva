<script lang="ts" setup>
import { useHelloWorld } from '#composables'
import { isEmpty } from 'lodash'
import { ref, watch } from 'vue'
import type { ExampleCounterProps } from '.'

// TODO: Use type `ExampleCounterProps` instead of re-defining the props
// after Vue fix their issue: https://github.com/vuejs/core/issues/8482
const { minValue, maxValue, touchedMaxMessage } = defineProps<{
  title: ExampleCounterProps['title']
  minValue: ExampleCounterProps['minValue']
  maxValue: ExampleCounterProps['maxValue']
  touchedMaxMessage: ExampleCounterProps['touchedMaxMessage']
}>()

const counterVal = ref(minValue)

useHelloWorld()

watch(counterVal, (newValue) => {
  if (newValue < maxValue) return

  alert(touchedMaxMessage)
})
</script>

<template>
  <h2 v-if="!isEmpty(title)" class="tw-text-sm tw-text-white">
    {{ title }}
  </h2>
  <input id="counter" v-model="counterVal" type="number" name="counter" :min="minValue" :max="maxValue" />
</template>
