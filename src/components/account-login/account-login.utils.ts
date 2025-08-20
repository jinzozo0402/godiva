export const ACCOUNT_LOGIN_SELECTORS = {
  loginForm: '[data-login-form]',
  recoverPasswordForm: '[data-recover-form]',
  toggleLoginButtonForm: '[data-login-button]',
  toggleRecoverButton: '[data-recover-button]'
} as const

export function toggleForms(
  loginFormElement: HTMLElement,
  recoverPasswordForm: HTMLElement,
  showRecover: boolean
): void {
  if (showRecover) {
    loginFormElement.style.display = 'none'
    recoverPasswordForm.style.display = 'block'
  } else {
    loginFormElement.style.display = 'block'
    recoverPasswordForm.style.display = 'none'
  }
}
