import postcssCriticalSplit from '@lionstone-digital/postcss-critical-split'
import autoprefixer from 'autoprefixer'
import postcssImport from 'postcss-import'
import tailwindcss from 'tailwindcss'
import nesting from 'tailwindcss/nesting/index.js'

export default {
  plugins: [
    postcssImport(),
    nesting(),
    tailwindcss(),
    autoprefixer(),
    postcssCriticalSplit({
      output: process.env.NODE_ENV === 'production' ? 'rest' : 'input',
      cleanPrevBuild: process.env.NODE_ENV === 'production'
    })
  ]
}
