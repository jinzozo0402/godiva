// Shared product form library for common functionality

// Types
export interface CartResponse {
  [key: string]: unknown
}

export interface ProductAddedEvent extends CustomEvent {
  detail: {
    cartData: CartResponse
    formData: Record<string, unknown>
  }
}

export interface AddToCartOptions {
  productId: string
  quantity?: number
  properties?: Record<string, unknown>
}

// Error handling
export class ProductFormError extends Error {
  constructor(
    message: string,
    public originalError?: unknown
  ) {
    super(message)
    this.name = 'ProductFormError'
  }
}

// Cart API utilities
export const cartAPI = {
  async addToCart(formData: FormData): Promise<CartResponse> {
    const response = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: formData
    })

    const data = await response.json()

    // Check for Shopify error response
    if (
      typeof data === 'object' &&
      data !== null &&
      'status' in data &&
      typeof (data as { status?: unknown }).status === 'number' &&
      (data as { status: number }).status !== 200
    ) {
      throw new ProductFormError(`Add to cart failed: ${JSON.stringify(data)}`)
    }

    return data
  },

  async addToCartByProductId(options: AddToCartOptions): Promise<CartResponse> {
    const { productId, quantity = 1, properties = {} } = options

    const formData = new FormData()

    formData.append('id', productId)
    formData.append('quantity', quantity.toString())

    // Add properties if any
    Object.entries(properties).forEach(([key, value]) => {
      formData.append(`properties[${key}]`, String(value))
    })

    return this.addToCart(formData)
  }
}

// Event utilities
export const eventUtils = {
  dispatchProductAdded(cartData: CartResponse, formData: FormData | Record<string, unknown>): void {
    const formDataObj = formData instanceof FormData ? Object.fromEntries(formData) : formData

    const productAddedEvent = new CustomEvent('product:added', {
      detail: {
        cartData,
        formData: formDataObj
      }
    }) as ProductAddedEvent

    window.dispatchEvent(productAddedEvent)
  },

  dispatchProductFormError(error: Error): void {
    const errorEvent = new CustomEvent('product:form-error', {
      detail: { error: error.message },
      bubbles: true
    })

    window.dispatchEvent(errorEvent)
  }
}

// Form handlers
export const formHandlers = {
  async handleFormSubmit(e: Event): Promise<void> {
    e.preventDefault()
    e.stopPropagation()

    const form = e.currentTarget as HTMLFormElement

    try {
      const formData = new FormData(form)
      const cartData = await cartAPI.addToCart(formData)

      // Dispatch success event
      eventUtils.dispatchProductAdded(cartData, formData)
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Add to cart failed:', error)

      // Dispatch error event
      eventUtils.dispatchProductFormError(error instanceof Error ? error : new Error('Unknown error'))
    }
  }
}

// Global add to cart functions
export const addToCartUtils = {
  // Add to cart by product ID (for button clicks, etc.)
  async addToCartByProductId(options: AddToCartOptions): Promise<CartResponse> {
    try {
      const cartData = await cartAPI.addToCartByProductId(options)

      // Dispatch success event
      eventUtils.dispatchProductAdded(cartData, {
        productId: options.productId,
        quantity: options.quantity,
        properties: options.properties
      })

      return cartData
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Add to cart failed:', error)

      // Dispatch error event
      eventUtils.dispatchProductFormError(error instanceof Error ? error : new Error('Unknown error'))

      throw error
    }
  },

  // Create button click handler for add to cart
  createAddToCartButtonHandler(
    productId: string,
    quantity: number = 1,
    properties: Record<string, unknown> = {}
  ): (e: Event) => Promise<void> {
    return async (e: Event) => {
      e.preventDefault()
      e.stopPropagation()

      try {
        await this.addToCartByProductId({ productId, quantity, properties })
      } catch (error) {
        // Error is already handled in addToCartByProductId
      }
    }
  }
}

// Form utilities for different components
export const formUtils = {
  // Create form submit handler for any form
  createFormSubmitHandler(): (e: Event) => Promise<void> {
    return formHandlers.handleFormSubmit
  },

  // Create form submit handler with custom error handling
  createFormSubmitHandlerWithError(customErrorHandler?: (error: Error) => void): (e: Event) => Promise<void> {
    return async (e: Event) => {
      e.preventDefault()
      e.stopPropagation()

      const form = e.currentTarget as HTMLFormElement

      try {
        const formData = new FormData(form)
        const cartData = await cartAPI.addToCart(formData)

        // Dispatch success event
        eventUtils.dispatchProductAdded(cartData, formData)
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('Add to cart failed:', error)

        const errorObj = error instanceof Error ? error : new Error('Unknown error')

        // Dispatch error event
        eventUtils.dispatchProductFormError(errorObj)

        // Call custom error handler if provided
        if (customErrorHandler) {
          customErrorHandler(errorObj)
        }
      }
    }
  }
}
