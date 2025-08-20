/* eslint-disable no-console */
import { applySentryToVueApp, decode } from '#libs'
import { logger } from '@nanostores/logger'
import { devtools } from '@nanostores/vue/devtools'
import { isEmpty } from 'lodash'
import type { AnyStore } from 'nanostores'
import { createApp, type App, type Component as VueComponent } from 'vue'
import { z } from 'zod'

export type ComponentElement<TSchema extends z.ZodTypeAny> = BaseHTMLElement<TSchema> & HTMLElement

/**
 * Abstract base class for creating type-safe custom HTML elements with optional Vue.js integration
 */
export abstract class BaseHTMLElement<
  TPropsSchema extends z.ZodTypeAny,
  TUtilities extends Record<string, unknown> = Record<string, unknown>
> extends HTMLElement {
  /** Parsed and validated props */
  public props!: z.infer<TPropsSchema>

  /** Utilities injected into the component */
  public readonly utilities: TUtilities

  /** Debug stores for nanostores devtools or logger */
  protected readonly debugStores: Record<string, AnyStore>

  /** Zod schema for props validation */
  protected readonly propsSchema: TPropsSchema

  /** Vue component definition, if using Vue */
  protected readonly vueComponent?: VueComponent

  /** Optional map of store loggers destroy functions */
  private destroyNanoLogger?: () => void

  /** Vue app instance, if mounted */
  private vueApp?: App

  constructor(
    schema: TPropsSchema,
    utilities: TUtilities = {} as TUtilities,
    debugStores: Record<string, AnyStore> = {},
    vueComponent?: VueComponent
  ) {
    super()

    this.propsSchema = schema
    this.utilities = utilities
    this.debugStores = debugStores
    this.vueComponent = vueComponent

    this.parseProps()
    this.removeAttribute('data-props')
    this.onConstructed()
  }

  /** Name used when defining the custom element */
  public abstract override readonly tagName: string

  /** Helper to register the element with the browser */
  public static register(tagName: string, elConstructor: new (...args: unknown[]) => BaseHTMLElement<z.ZodTypeAny>) {
    if (customElements.get(tagName)) {
      console.warn(`🤫 Custom element ${tagName} already registered. Skip!`)

      return
    }

    console.log(`🚀 Registered custom element: ${tagName}`)
    customElements.define(tagName, elConstructor as CustomElementConstructor)
  }

  /** Whether this element should mount the Vue app */
  public get isVue() {
    return this.dataset.isVue === 'true'
  }

  /** Called just after construction but before connectedCallback */
  protected onConstructed() {
    // Override in subclasses
  }

  /** Called when element is appended to DOM */
  protected onConnected() {
    // Override in subclasses
  }

  /** Called when element is removed from DOM */
  protected onDisconnected() {
    // Override in subclasses
  }

  /** Default connectedCallback wiring */
  connectedCallback() {
    if (this.isVue && this.vueComponent) {
      this.mountVue()
    } else if (!isEmpty(this.debugStores)) {
      this.destroyNanoLogger = logger(this.debugStores)
    }

    this.onConnected()
  }

  /** Default disconnectedCallback wiring */
  disconnectedCallback() {
    if (this.vueApp) {
      this.vueApp.unmount()
      this.vueApp = undefined
    }

    if (this.destroyNanoLogger) {
      this.destroyNanoLogger()
      this.destroyNanoLogger = undefined
    }

    this.onDisconnected()
  }

  /** Parse and validate props from data-props attribute using zod */
  private parseProps() {
    const rawProps = this.dataset.props ? decode(this.dataset.props) : '{}'
    const parsedProps = JSON.parse(rawProps)
    const result = this.propsSchema.safeParse(parsedProps)

    if (!result.success) {
      console.error(`🤫 Invalid props for <${this.tagName}>. Skip!`, this, result.error)

      return
    }

    this.props = result.data
  }

  /** Initialize and mount Vue application */
  private mountVue() {
    if (!this.vueComponent) {
      console.error(`🤫 Vue component missing for <${this.tagName}>. Skip!`, this)

      return
    }

    if (this.vueApp) {
      console.warn(`🤫 Vue app already mounted for <${this.tagName}>. Skip!`, this)

      return
    }

    const app = createApp(this.vueComponent as VueComponent, this.props)

    if (!isEmpty(this.debugStores)) {
      app.use(devtools, this.debugStores)
    }

    applySentryToVueApp(app)

    app.mount(this)
    this.vueApp = app
  }
}
