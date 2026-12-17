import js from '@eslint/js'
import astro from 'eslint-plugin-astro'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
  globalIgnores(['dist/', '.astro/', 'test-results/', 'playwright-report/']),
  js.configs.recommended,
  // Componentes .astro (el frontmatter en TypeScript lo lee @typescript-eslint/parser).
  ...astro.configs.recommended,
  // Codigo que corre en el navegador.
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  // Configuracion, scripts y pruebas E2E: corren en Node.
  {
    files: ['*.config.{js,mjs}', 'scripts/**/*.mjs', 'e2e/**/*.js'],
    languageOptions: { globals: globals.node },
  },
])
