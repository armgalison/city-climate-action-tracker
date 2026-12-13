import { defineConfig } from 'vitest/config';

// Boots the whole API against a real PostgreSQL, in a database of its own.
export default defineConfig({
  test: {
    globals: true,
    include: ['test/**/*.api-spec.ts'],
    fileParallelism: false,
    env: {
      NODE_ENV: 'test',
      DB_NAME: 'climate_tracker_test',
      // Never reach the real LLM, even when .env has a key.
      ANTHROPIC_API_KEY: 'test-key',
    },
  },
});
