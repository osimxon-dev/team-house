import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globalSetup: './test/tempFolder.ts',
    testTimeout: 15_000, // many tests start real processes (git, the MCP script): a busy machine needs longer than 5 s
  },
});
