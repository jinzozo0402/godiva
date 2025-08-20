import { buildComponent } from '#components/base'
import { ACCOUNT_LOGIN_SELECTORS, toggleForms } from './account-login.utils'

import '#components/account-forms/account-forms.css'
import '#styles/choice-field.css'

export const AccountLogin = buildComponent({
  name: 'account-login',

  onConnected(element) {
    const loginForm = element.querySelector<HTMLElement>(ACCOUNT_LOGIN_SELECTORS.loginForm)
    const recoverForm = element.querySelector<HTMLElement>(ACCOUNT_LOGIN_SELECTORS.recoverPasswordForm)
    const toggleToLoginBtn = element.querySelector<HTMLElement>(ACCOUNT_LOGIN_SELECTORS.toggleLoginButtonForm)
    const toggleToRecoverBtn = element.querySelector<HTMLElement>(ACCOUNT_LOGIN_SELECTORS.toggleRecoverButton)

    if (!loginForm || !recoverForm) return

    const cleanup: Array<() => void> = []

    const toggleByHash = () => {
      const showRecover = window.location.hash === '#recover'

      toggleForms(loginForm, recoverForm, showRecover)
    }

    window.addEventListener('hashchange', toggleByHash)
    cleanup.push(() => window.removeEventListener('hashchange', toggleByHash))

    toggleByHash()

    const addToggleHandler = (button: HTMLElement | null, showRecoverForm: boolean) => {
      if (!button) return
      const handler = () => toggleForms(loginForm, recoverForm, showRecoverForm)

      button.addEventListener('click', handler)
      cleanup.push(() => button.removeEventListener('click', handler))
    }

    addToggleHandler(toggleToLoginBtn, false)
    addToggleHandler(toggleToRecoverBtn, true)
    ;(element as AccountLoginElement)._accountLoginCleanup = cleanup
  },

  onDisconnected(element) {
    const cleanup = (element as AccountLoginElement)._accountLoginCleanup

    cleanup?.forEach((fn) => fn())
    delete (element as AccountLoginElement)._accountLoginCleanup
  }
})

interface AccountLoginElement extends HTMLElement {
  _accountLoginCleanup?: Array<() => void>
}

declare global {
  interface HTMLElementTagNameMap {
    'account-login': typeof AccountLogin
  }
}
