import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  /*
  environment: 'jsdom'	Simulates browser DOM APIs for React tests.
  globals: true	Makes describe, it, expect available globally.
  setupFiles(setup.ts)	Runs common test setup before test files.
  */
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.ts',
  },
});