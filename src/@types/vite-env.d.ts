/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SENTRY_AUTH_TOKEN: string
  readonly VITE_SENTRY_ORG: string
  readonly VITE_SENTRY_PROJECT: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
