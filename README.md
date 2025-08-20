# Godiva Shopify Theme

## Prerequisites\*

Please install the following required technologies in your machine and **DO NOT** use any alternatives:

- [PNPM](https://pnpm.io/) _(much better than Yarn or NPM)_
- [Shopify CLI 3](https://shopify.dev/docs/themes/tools/cli) _(latest stable version of Shopify CLI)_
- Node >=20.12.1 & npm >= 10.5.0

## Steps to onboard

1. Install package: `pnpm i`.
1. Make sure your working branch is up-to-date with `main`/`master` after fetching the latest updates from Git.
1. Run dev: `pnpm dev --store <your-store-name>`

## Steps to deploy

1. Fetch the latest updates from Git: `git fetch --all`
1. Checkout and make sure branch `staging` (live store) or `dev-store` are up-to-date with `main`/`master`
1. Merge your demanded branches into `staging`/`dev-store`
1. Install package if needed: `pnpm install`
1. Build the project: `pnpm build`
1. Commit all built files with commit message `Process styles and scripts`
1. Push that commit to Github repository
1. Push content to theme:
   1. For Github integration, just connect branch to a theme on your store
   1. For manual, run `pnpm shopify:push --store <your-store-name>` and choose correct theme to push

## The `src` directory

Here is where we put all codebase to customize and develop the theme. The directory structure is as follows:

- `@types`: Manage all global auto-loaded types within `d.ts` files.
- `components`: Manage all components including their code logic, styles, and other related files.
- `composables`: Manage all Vue composables of the project.
- `entries`: Manage all entries of the project. Normally are layouts, pages or sections.
- `libs`: Manage all shared code logic among project.
- `stores`: Manage all Nanostores related codes.
- `styles`: Manage all global-shared styles such as base, variables, vendors, mixins, overrides, etc.

## Must keep in mind

1. Maintain code that is succinct, encapsulated, semantically meaningful, easily reusable, and straightforward to comprehend and implement.
1. Only entry files with a `.ts` extension will be recognized. Ensure to import the associated `.css` entry-files into these.
1. Reserve entry creation exclusively for complex scopes, including Templates, Sections, Features, etc.
1. Components should be created solely for smaller scopes, such as Snippets, Modules, and Reusable Components.
1. Only use the `@types` directory to create global types that will be auto-loaded by the compiler.

## Main technologies in use

- [Vite](https://vitejs.dev/)
- [Vue 3](https://vuejs.org/) + [TypeScript](https://www.typescriptlang.org/)
- [Nanostores](https://github.com/nanostores/nanostores)
- [TailwindCSS](https://tailwindcss.com/) + [PostCSS](https://postcss.org/)
- [Eslint](https://eslint.org/) + [Prettier](https://prettier.io/) + [Theme Check](https://shopify.dev/docs/themes/tools/theme-check)
- [Lodash](https://lodash.com/) + [Utility Types](https://www.npmjs.com/package/utility-types) + [VueUse](https://vueuse.org/)

## Recommended IDE Setup

- [VS Code](https://code.visualstudio.com/)
- [Vue Official](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable or remove Vetur)
- [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin)
- [JavaScript and TypeScript Nightly](https://marketplace.visualstudio.com/items?itemName=ms-vscode.vscode-typescript-next)
- [Pretty TypeScript Errors](https://marketplace.visualstudio.com/items?itemName=yoavbls.pretty-ts-errors)
- [Error Lens](https://marketplace.visualstudio.com/items?itemName=usernamehw.errorlens)
- [TypeScript Importer](https://marketplace.visualstudio.com/items?itemName=pmneo.tsimporter)
- [Sort Typescript Imports](https://marketplace.visualstudio.com/items?itemName=miclo.sort-typescript-imports)
- [Tailwind CSS IntelliSense](https://marketplace.visualstudio.com/items?itemName=bradlc.vscode-tailwindcss)
- [ESLint](https://marketplace.visualstudio.com/items?itemName=dbaeumer.vscode-eslint)
- [Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)
- [Prettier ESLint](https://marketplace.visualstudio.com/items?itemName=rvest.vs-code-prettier-eslint)
- [Shopify Liquid](https://marketplace.visualstudio.com/items?itemName=Shopify.theme-check-vscode)

## Type Support For `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [TypeScript Vue Plugin (Volar)](https://marketplace.visualstudio.com/items?itemName=Vue.vscode-typescript-vue-plugin) to make the TypeScript language service aware of `.vue` types.

If the standalone TypeScript plugin doesn't feel fast enough to you, Volar has also implemented a [Take Over Mode](https://github.com/johnsoncodehk/volar/discussions/471#discussioncomment-1361669) that is more performant. You can enable it by the following steps:

1. Disable the built-in TypeScript Extension
1. Run `Extensions: Show Built-in Extensions` from VSCode's command palette
1. Find `TypeScript and JavaScript Language Features`, right click and select `Disable (Workspace)`
1. Reload the VSCode window by running `Developer: Reload Window` from the command palette.
