import { sentryVitePlugin } from '@sentry/vite-plugin'
import vue from '@vitejs/plugin-vue'
import dns from 'dns'
import fs from 'fs'
import { globSync } from 'glob'
import isEmpty from 'lodash/isEmpty'
import path from 'path'
import { defineConfig, loadEnv, normalizePath } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

dns.setDefaultResultOrder('verbatim')

const HOST = 'localhost'
const PORT = 5173
const ROOT_PATH = './'
const SRC_DIR = 'src'
const ENTRIES_DIR = path.join(ROOT_PATH, SRC_DIR, 'entries')
const ASSETS_DIR = 'assets'

const entries = globSync(normalizePath(path.join(ENTRIES_DIR, '**/*.ts')))
const input = entries.reduce(
  (res, entry) => {
    res[getEntryNameFromPath(entry)] = entry

    return res
  },
  {} as Record<string, string>
)

// https://vitejs.dev/config/
export default defineConfig(({ mode, command }) => {
  if (command === 'build') {
    cleanUpPreviousBuild()
  }

  const env = loadEnv(mode, process.cwd())

  const sentryAuth = env.VITE_SENTRY_AUTH_TOKEN
  const sentryOrg = env.VITE_SENTRY_ORG
  const sentryProject = env.VITE_SENTRY_PROJECT
  const isSentryConfigured = !isEmpty(sentryAuth) && !isEmpty(sentryOrg) && !isEmpty(sentryProject)

  return {
    plugins: [
      tsconfigPaths(),
      vue({
        template: {
          compilerOptions: {
            // https://vuejs.org/guide/extras/web-components.html#using-custom-elements-in-vue
            isCustomElement: (tag) => tag.includes('-')
          }
        }
      }),
      // Put the Sentry vite plugin after all other plugins
      isSentryConfigured &&
        sentryVitePlugin({
          org: sentryOrg,
          project: sentryProject,
          authToken: sentryAuth
        })
    ].filter(Boolean),
    server: {
      host: HOST,
      port: PORT,
      strictPort: true,
      hmr: {
        host: HOST,
        port: PORT,
        protocol: 'ws'
      },
      cors: {
        origin: '*',
        methods: ['GET', 'POST']
      }
    },
    base: './',
    publicDir: false,
    build: {
      outDir: path.resolve(ROOT_PATH, ASSETS_DIR),
      assetsDir: '',
      emptyOutDir: false,
      sourcemap: false,
      rollupOptions: {
        input,
        output: {
          entryFileNames: (chunk) => `__entry-${chunk.name}.js`,
          chunkFileNames: (chunk) => `__entry-chunk-${chunk.name}.js`,
          assetFileNames: (asset) => `__entry-asset-${asset.names[0]}`
        }
      }
    }
  }
})

function cleanUpPreviousBuild() {
  const assetsDir = path.resolve(ROOT_PATH, ASSETS_DIR)
  const files = globSync(normalizePath(path.join(assetsDir, '**/__entry-*')))

  files.forEach((file) => {
    fs.unlinkSync(file)
  })
}

function getEntryNameFromPath(filePath: string) {
  const name = path.basename(filePath, path.extname(filePath))
  const dir = path.dirname(filePath).replace(ENTRIES_DIR, '').replace(/^\//, '')
  const entryName = path.join(dir, name).replace(/\//g, '_')

  return entryName
}
