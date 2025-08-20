import type { AnyStore } from 'nanostores'
import type { Component as VueComponent } from 'vue'
import { z } from 'zod'
import { BaseHTMLElement, type ComponentElement } from './BaseHTMLElement'

type ComponentConfig<TSchema extends z.ZodTypeAny> = {
  name: string
  propsSchema?: TSchema
  debugStores?: Record<string, AnyStore>
  vueComponent?: VueComponent
  onConstructed?: (element: ComponentElement<TSchema>) => void
  onConnected?: (element: ComponentElement<TSchema>) => void
  onDisconnected?: (element: ComponentElement<TSchema>) => void
}

export function buildComponent<TSchema extends z.ZodTypeAny>(config: ComponentConfig<TSchema>) {
  class DynamicComponent extends BaseHTMLElement<TSchema> {
    public readonly tagName = config.name

    constructor() {
      super((config.propsSchema ?? z.object({})) as unknown as TSchema, config.debugStores ?? {}, config.vueComponent)
    }

    protected override onConstructed(): void {
      config.onConstructed?.(this as ComponentElement<TSchema>)
    }

    protected override onConnected(): void {
      config.onConnected?.(this as ComponentElement<TSchema>)
    }

    protected override onDisconnected(): void {
      config.onDisconnected?.(this as ComponentElement<TSchema>)
    }
  }

  BaseHTMLElement.register(config.name, DynamicComponent)

  return DynamicComponent as unknown as ComponentElement<TSchema>
}
