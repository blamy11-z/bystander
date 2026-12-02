import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/bystander/',
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
});
