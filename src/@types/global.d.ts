interface Window {
  // Built-in global variables for Shopify theme
  Shopify: {
    shop: string
    locale: string
    currency: {
      active: string
      rate: string
    }
    country: string
    theme: {
      name: string
      id: number
      theme_store_id: string | null
      role: string
      handle: string | null
      style: {
        id: string | null
        handle: string | null
      }
    }
    cdnHost: string
    routes: {
      root: string
    }
  }

  // Our global variables defined in "snippets/_global.liquid"
  GlobalVars: {
    currencyCode: string
    moneyFormat: string
    shopifyCdn: string
    fileCdn: string
    sentryDsn: string
    customApiBaseUrl: string
  }

  // Card Isle third-party integration
  initiate_card_isle_widget?: (reinit?: boolean) => void
}

interface CustomEventParams {
  StepperChange: CustomEvent<{
    groupId?: string
    step: number
  }>
}

interface CustomEventMap {
  'stepper:change': CustomEventParams['StepperChange']
}

interface Document {
  addEventListener<K extends keyof CustomEventMap>(
    type: K,
    listener: (this: Document, ev: CustomEventMap[K]) => void
  ): void
  removeEventListener<K extends keyof CustomEventMap>(
    type: K,
    listener: (this: Document, ev: CustomEventMap[K]) => void
  ): void
  dispatchEvent<K extends keyof CustomEventMap>(ev: CustomEventMap[K]): void
}
