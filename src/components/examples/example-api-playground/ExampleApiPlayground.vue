<script lang="ts" setup>
import { ref } from 'vue'

type TranslationResponse = {
  translatedText: string
}

const isTranslating = ref(false)
const translatedText = ref('')

const handleTranslateText = async (e: Event) => {
  if (!(e.target instanceof HTMLFormElement)) {
    return
  }

  isTranslating.value = true
  translatedText.value = ''

  const formData = new FormData(e.target)
  const payload = Object.fromEntries(formData.entries())

  try {
    const endpoint = `${window.GlobalVars.customApiBaseUrl}/languages/translate`
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(`Failed to translate text: ${response.statusText} (${response.status})`)
    }

    const data = (await response.json()) as TranslationResponse

    translatedText.value = data.translatedText
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to translate text:', error)
  } finally {
    isTranslating.value = false
  }
}

const isEnqueuing = ref(false)

const handleEnqueueBackupApodTasks = async (e: Event) => {
  if (!(e.target instanceof HTMLFormElement)) {
    return
  }

  isEnqueuing.value = true

  const formData = new FormData(e.target)
  const payload = Object.fromEntries(formData.entries()) as Record<string, string | number>

  payload.dayCount = Number(payload.dayCount)
  payload.hourlyBatchSize = Number(payload.hourlyBatchSize)

  try {
    const endpoint = `${window.GlobalVars.customApiBaseUrl}/nasa-apods/enqueue-backup-task`
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'ngrok-skip-browser-warning': 'true'
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(`Failed to enqueue backup APOD tasks: ${response.statusText} (${response.status})`)
    }

    // eslint-disable-next-line no-console
    console.log('Backup APOD tasks enqueued successfully')
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to enqueue backup APOD tasks:', error)
  } finally {
    isEnqueuing.value = false
  }
}
</script>

<template>
  <h2 class="tw-my-2">Example API Playground</h2>

  <div class="tw-w-fit tw-bg-neutral-100 tw-p-3">
    <h3 class="tw-text-base">Translate Text</h3>
    <form class="tw-flex tw-gap-4" @submit.prevent="handleTranslateText">
      <label for="translateText" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Text
        <input id="translateText" name="text" />
      </label>
      <label for="originLanguage" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Origin Language
        <select id="originLanguage" name="from">
          <option value="en" selected>English</option>
          <option value="vi">Vietnamese</option>
        </select>
      </label>
      <label for="targetLanguage" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Target Language
        <select id="targetLanguage" name="to">
          <option value="en">English</option>
          <option value="vi" selected>Vietnamese</option>
        </select>
      </label>
      <button :disabled="isTranslating" type="submit">Translate</button>
    </form>

    <span v-if="translatedText" class="tw-mt-3 tw-inline-block tw-text-sm tw-text-green-600">
      Translated Text: <b>{{ translatedText }}</b>
    </span>
  </div>

  <div class="tw-w-fit tw-bg-neutral-100 tw-p-3">
    <h3 class="tw-text-base">Enqueue Backup Apod Tasks</h3>
    <form class="tw-flex tw-gap-4" @submit.prevent="handleEnqueueBackupApodTasks">
      <label for="startDate" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Start Date
        <input id="startDate" name="date" type="date" />
      </label>
      <label for="numberOfDays" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Number Of Days
        <input id="numberOfDays" name="dayCount" type="number" min="1" max="50" step="1" />
      </label>
      <label for="hourlyBatchSize" class="tw-flex tw-flex-col tw-gap-2 tw-text-sm">
        Hourly Batch Size
        <input id="hourlyBatchSize" name="hourlyBatchSize" type="number" min="1" max="10" step="1" />
      </label>
      <button :disabled="isEnqueuing" type="submit">Enqueue</button>
    </form>
  </div>
</template>
