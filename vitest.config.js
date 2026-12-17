import { defineConfig } from 'vitest/config'

// Pruebas unitarias de la logica de src/. Las E2E (e2e/) las ejecuta Playwright
// sobre el build.
export default defineConfig({
  test: {
    include: ['src/**/*.test.js'],
  },
})
