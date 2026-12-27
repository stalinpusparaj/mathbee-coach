import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    environment: 'node',
    testTimeout: 20_000, // some tests draw every scene: well under a second of work, but the limit is clock time and the machine may be busy
  },
});
