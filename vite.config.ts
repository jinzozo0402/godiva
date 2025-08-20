import { sentryVitePlugin } from '@sentry/vite-plugin'
import vue from '@vitejs/plugin-vue'
import dns from 'dns'
import fs from 'fs'
import { globSync } from 'glob'
import isEmpty from 'lodash/isEmpty'
import path from 'path'
import { OutputAsset, OutputChunk, PluginContext } from 'rollup'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'

dns.setDefaultResultOrder('verbatim')

const HOST = 'localhost'
const PORT = 5173
const ENTRIES_DIR = path.resolve('./src/entries')
const ASSETS_DIR = path.resolve('./assets')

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
      fixCssAssetImports(),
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
      outDir: ASSETS_DIR,
      assetsDir: '',
      emptyOutDir: false,
      sourcemap: false,
      copyPublicDir: false,
      rollupOptions: {
        input,
        output: {
          entryFileNames: () => '__entry-[name].js',
          chunkFileNames: () => '__chunk-[name].js',
          assetFileNames: (asset) => {
            const name = asset.names[0] || asset.name
            const baseName = path.basename(name, path.extname(name))
            const matchedEntry = Object.entries(input).find(([key]) => key.endsWith(baseName))
            const matchedEntryName = matchedEntry ? matchedEntry[0] : ''

            // For CSS files, try to match to their corresponding entry
            return !isEmpty(matchedEntryName) ? `__entry-${matchedEntryName}.css` : '__asset-[name].[ext]'
          }
        }
      }
    }
  }
})

function getEntryNameFromPath(filePath: string) {
  const name = path.basename(filePath, path.extname(filePath))
  const dir = path.dirname(filePath).replace(ENTRIES_DIR, '').replace(/^\//, '')

  return path.join(dir, name).replace(/\//g, '_')
}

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
        path.join(ASSETS_DIR, '**/__asset-*')
      ])

      files.forEach((file) => fs.unlinkSync(file))
    }
  }
}

function fixCssAssetImports(): Plugin {
  return {
    name: 'fix-css-asset-imports',
    writeBundle(_, bundle) {
      const entryAssets = getEntryDependentAssets(this, bundle)

      entryAssets.forEach((assets, entryName) => {
        if (isEmpty(assets)) return

        const cssEntryName = entryName.replace('.js', '.css')
        const existingContent = (bundle[cssEntryName] as OutputAsset)?.source
        const assetImports = assets.map((asset) => `@import url('./${asset}');`).join('\n')
        const fixedContent = existingContent ? `${assetImports}\n${existingContent}` : assetImports

        fs.writeFileSync(path.join(ASSETS_DIR, cssEntryName), fixedContent)
      })
    }
  }
}

function getEntryDependentAssets(context: PluginContext, bundle: Record<string, OutputAsset | OutputChunk>) {
  const cssAssets = Object.keys(bundle).filter((name) => name.startsWith('__asset-') && name.endsWith('.css'))
  const entryDependentAssets = new Map<string, string[]>()

  for (const [entryName, chunk] of Object.entries(bundle)) {
    if (chunk.type !== 'chunk' || !chunk.isEntry) continue

    const allCssImports = chunk.moduleIds.flatMap((id) => traverseCssImports(context, id))
    const matchingImportedAssets = allCssImports.map((cssFile) => findMatchingAsset(cssFile, cssAssets)).filter(Boolean)
    const uniqueAssets = [...new Set(matchingImportedAssets)]

    entryDependentAssets.set(entryName, uniqueAssets)
  }

  return entryDependentAssets
}

function traverseCssImports(context: PluginContext, moduleId: string, visited = new Set<string>()) {
  if (visited.has(moduleId)) return []

  visited.add(moduleId)

  const moduleInfo = context.getModuleInfo(moduleId)

  if (!moduleInfo?.importedIds) return []

  const results: string[] = []

  for (const id of moduleInfo.importedIds) {
    if (id.endsWith('.css')) {
      results.push(id)
    } else {
      results.push(...traverseCssImports(context, id, visited))
    }
  }

  return results
}

function findMatchingAsset(cssFile: string, cssAssets: string[]) {
  return cssAssets.find((asset) => asset.includes(path.basename(cssFile, '.css')))
}
