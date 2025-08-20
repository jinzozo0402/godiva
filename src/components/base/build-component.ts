import type { AnyStore } from 'nanostores'
import type { Component as VueComponent } from 'vue'
import { z } from 'zod'
import { BaseHTMLElement, type ComponentElement } from './BaseHTMLElement'

type ComponentConfig<
  TSchema extends z.ZodTypeAny,
  TUtilities extends Record<string, unknown> = Record<string, unknown>
> = {
  name: string
  propsSchema?: TSchema
  utilities?: TUtilities
  debugStores?: Record<string, AnyStore>
  vueComponent?: VueComponent
  onConstructed?: (element: ComponentElement<TSchema>) => void
  onConnected?: (element: ComponentElement<TSchema>) => void
  onDisconnected?: (element: ComponentElement<TSchema>) => void
}

export function buildComponent<
  TSchema extends z.ZodTypeAny,
  TUtilities extends Record<string, unknown> = Record<string, unknown>
>(config: ComponentConfig<TSchema, TUtilities>) {
  class DynamicComponent extends BaseHTMLElement<TSchema, TUtilities> {
    public readonly tagName = config.name

    constructor() {
      super(
        (config.propsSchema ?? z.object({})) as unknown as TSchema,
        config.utilities ?? ({} as TUtilities),
        config.debugStores ?? {},
        config.vueComponent
      )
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
