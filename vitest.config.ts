import { defineConfig } from 'vitest/config'

// Unit tests only: Playwright specs in tests/e2e run via `npm run test:e2e`
// and must not be collected by vitest.
export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
  },
})
