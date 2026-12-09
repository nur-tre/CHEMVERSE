import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.js'],
    testTimeout: 90000,
    hookTimeout: 180000,
    pool: 'forks',
    fileParallelism: false,
    include: ['tests/**/*.test.js'],
  },
});
