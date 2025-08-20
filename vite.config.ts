import { sentryVitePlugin } from '@sentry/vite-plugin'
import vue from '@vitejs/plugin-vue'
import dns from 'dns'
import fs from 'fs'
import { globSync } from 'glob'
import isEmpty from 'lodash/isEmpty'
import path from 'path'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

dns.setDefaultResultOrder('verbatim')

const HOST = 'localhost'
const PORT = 5173
const ENTRIES_DIR = path.resolve('./src/entries')
const ASSETS_DIR = path.resolve('./assets')
const MANIFEST_FILE = '__manifest.json'
const MANIFEST_SNIPPET_FILE = path.resolve('./snippets/_entry-manifest.liquid')

const entries = globSync(path.join(ENTRIES_DIR, '**/*.ts'))
const input = entries.reduce(
  (res, entry) => {
    res[getEntryNameFromPath(entry)] = entry

    return res
  },
  {} as Record<string, string>
)

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const sentryAuth = env.VITE_SENTRY_AUTH_TOKEN
  const sentryOrg = env.VITE_SENTRY_ORG
  const sentryProject = env.VITE_SENTRY_PROJECT
  const isSentryConfigured = !isEmpty(sentryAuth) && !isEmpty(sentryOrg) && !isEmpty(sentryProject)

  return {
    base: './',
    publicDir: false,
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
    build: {
      outDir: ASSETS_DIR,
      assetsDir: '',
      emptyOutDir: false,
      sourcemap: false,
      manifest: MANIFEST_FILE,
      copyPublicDir: false,
      rollupOptions: {
        input,
        output: {
          entryFileNames: () => '__entry-[name].js',
          chunkFileNames: () => '__chunk-[name].js',
          assetFileNames: () => '__asset-[name].[ext]'
        }
      }
    },
    plugins: [
      cleanUpPreviousBuild(),
      tsconfigPaths(),
      vue({
        template: {
          compilerOptions: {
            isCustomElement: (tag) => tag.includes('-')
          }
        }
      }),
      buildEntryManifestSnippet(),
      // Put the Sentry vite plugin after all other plugins
      isSentryConfigured &&
        sentryVitePlugin({
          org: sentryOrg,
          project: sentryProject,
          authToken: sentryAuth
        })
    ].filter(Boolean)
  }
})

function cleanUpPreviousBuild(): Plugin {
  let isBuildCommand = false

  return {
    name: 'clean-up-previous-build',
    config(_, { command }) {
      isBuildCommand = command === 'build'
    },
    buildStart() {
      if (!isBuildCommand) return

      const files = globSync([
        path.join(ASSETS_DIR, '**/__entry-*'),
        path.join(ASSETS_DIR, '**/__chunk-*'),
        path.join(ASSETS_DIR, '**/__asset-*'),
        path.join(ASSETS_DIR, MANIFEST_FILE)
      ])

      files.forEach((file) => fs.unlinkSync(file))
    }
  }
}

type Manifest = Record<
  string,
  {
    isEntry: boolean
    css: string[]
    imports: string[]
  }
>

function buildEntryManifestSnippet(): Plugin {
  return {
    name: 'build-entry-manifest-snippet',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
      const manifestText = fs.readFileSync(path.join(ASSETS_DIR, MANIFEST_FILE), 'utf-8')
      const manifest = JSON.parse(manifestText) as Manifest
      const entryCssImports = new Map<string, string[]>()

      for (const [entryName, entry] of Object.entries(manifest)) {
        if (!entry.isEntry) continue

        const cssImports = [
          ...(entry.css || []),
          ...(entry.imports || []).flatMap((importId) => collectCssImports(manifest, importId))
        ]

        entryCssImports.set(entryName, [...new Set(cssImports)])
      }

      const entryCssImportsContent = getEntryManifestContent(entryCssImports)
      const existingLiquidContent = fs.readFileSync(MANIFEST_SNIPPET_FILE, 'utf-8')
      const newLiquidContent = existingLiquidContent.replace(
        /{%- capture manifest -%}[\s\S]*?{%- endcapture -%}/,
        entryCssImportsContent
      )

      fs.writeFileSync(MANIFEST_SNIPPET_FILE, newLiquidContent)
    }
  }
}

function collectCssImports(manifest: Manifest, moduleId: string, visited = new Set<string>()) {
  if (visited.has(moduleId)) return []

  const module = manifest[moduleId]

  if (!module) return []
  if (isEmpty(module.css) && isEmpty(module.imports)) return []

  visited.add(moduleId)

  return [
    ...(module.css || []),
    ...(module.imports || []).flatMap((importId) => collectCssImports(manifest, importId, visited))
  ]
}

function getEntryManifestContent(entryCssImports: Map<string, string[]>) {
  const entryCssImportsContent = [...entryCssImports.entries()]
    .map(([entryPath, cssImports]) => {
      if (isEmpty(cssImports)) return ''

      const entryName = getEntryNameFromPath(path.resolve(entryPath))

      return `${entryName}:${cssImports.join(',')}`
    })
    .filter(Boolean)

  return `{%- capture manifest -%}\n${entryCssImportsContent.join('\n')}\n{%- endcapture -%}`
}

function getEntryNameFromPath(filePath: string) {
  const name = path.basename(filePath, path.extname(filePath))
  const dir = path.dirname(filePath).replace(ENTRIES_DIR, '').replace(/^\//, '')

  return path.join(dir, name).replace(/\//g, '_')
}
