import { defineConfig } from 'vitest/config';

// css: true olmazsa vitest stil dosyalarını boş verir.
export default defineConfig({
  test: { include: ['src/**/*.test.ts'], environment: 'node', css: true },
});
