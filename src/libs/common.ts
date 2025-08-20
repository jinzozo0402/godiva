/**
 * Improved version of native decodeURIComponent.
 *
 * @param {string} str - The string to be decoded.
 * @returns {string} The decoded string with '+' replaced by spaces.
 */
export const decode = (str: string): string => decodeURIComponent(str).replace(/\+/g, ' ')

/**
 * Add missing protocol to URL.
 *
 * Sometimes, Shopify doesn't add the protocol to the URL. This function will add it.
 *
 * @param url The URL to correct.
 * @param protocol The protocol to add to the URL.
 * @returns The URL with the correct protocol.
 */
export const correctUrlProtocol = (url: string, protocol: string = 'https') => {
  // We won't change any valid URLs
  if (url.startsWith('http://') || url.startsWith('https://')) return url

  return url.startsWith('//') ? `${protocol}:${url}` : `${protocol}://${url}`
}

/**
 * Formats a number of cents into a currency string using a Shopify format
 * string.
 *
 * https://help.shopify.com/en/manual/international/pricing/currency-formatting#currency-formatting-options
 *
 * Originally from: https://gist.github.com/stewartknapman/8d8733ea58d2314c373e94114472d44c
 *
 * @param cents - The number of cents to format.
 * @param formatString - The format string to use.
 * @returns The formatted currency string.
 */
export function formatCurrency(cents: number | string, formatString: string = '${{amount}}') {
  const placeholderRegex = /{{\s*(\w+)\s*}}/

  /**
   * Formats a number of cents into a currency string using the provided
   * precision, thousands separator, and decimal separator.
   * @param number - The number of cents to format.
   * @param precision - The number of decimal places to include.
   * @param thousands - The character to use as the thousands separator.
   * @param decimal - The character to use as the decimal separator.
   * @returns The formatted currency string.
   */
  function formatWithDelimiters(
    number: number | string,
    precision: number = 2,
    thousands: string = ',',
    decimal: string = '.'
  ) {
    const _number = typeof number === 'string' ? Number(number.replace('.', '')) : number

    if (isNaN(_number) || number == null) {
      return '0'
    }

    const numString = (_number / 100.0).toFixed(precision)
    const parts = numString.split('.')
    const dollars = parts[0]?.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, '$1' + thousands)
    const cents = parts[1] ? decimal + parts[1] : ''

    return dollars + cents
  }

  return formatString.replace(placeholderRegex, (match, placeholder) => {
    switch (placeholder) {
      case 'amount':
        // Ex.	1,134.65
        return formatWithDelimiters(cents, 2)
      case 'amount_no_decimals':
        // Ex. 1,135
        return formatWithDelimiters(cents, 0)
      case 'amount_with_comma_separator':
        // Ex. 1.134,65
        return formatWithDelimiters(cents, 2, '.', ',')
      case 'amount_no_decimals_with_comma_separator':
        // Ex. 1.135
        return formatWithDelimiters(cents, 0, '.', ',')
      case 'amount_with_apostrophe_separator':
        // Ex. 1'134.65
        return formatWithDelimiters(cents, 2, "'", '.')
      case 'amount_no_decimals_with_space_separator':
        // Ex. 1 135
        return formatWithDelimiters(cents, 0, ' ')
      case 'amount_with_space_separator':
        // 1 134,65
        return formatWithDelimiters(cents, 2, ' ', ',')
      case 'amount_with_period_and_space_separator':
        // 1 134.65
        return formatWithDelimiters(cents, 2, ' ', '.')
      default:
        return match
    }
  })
}

/**
 * Checks if the current device is mobile based on screen width.
 * Uses 1024px as the breakpoint (lg breakpoint in Tailwind).
 *
 * @returns {boolean} True if the device is mobile, false otherwise.
 */
export function isMobileDevice(): boolean {
  return window.innerWidth < 990
}

/**
 * Debounce function to limit function calls.
 * Useful for performance optimization when handling frequent events like scroll, resize, or input.
 *
 * @param func - The function to debounce.
 * @param wait - The number of milliseconds to delay.
 * @returns A debounced version of the function.
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout

  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}
