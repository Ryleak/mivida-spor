import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';

export default defineConfig({
  site: process.env.LIFE_SITE ?? 'http://localhost:4321',
  base: process.env.LIFE_BASE || '/',
  output: 'static',
  integrations: [preact()],
  vite: {
    build: { assetsInlineLimit: 0 },
    // Kas modelli stüdyo ayrı uygulamadır (ADR-0008); yerelde de yayındaki açılır.
    server: {
      proxy: { '/form-studyo': { target: 'https://ryleak.github.io', changeOrigin: true } },
    },
  },
  build: { inlineStylesheets: 'never' },
  security: {
    csp: {
      algorithm: 'SHA-256',
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self' https://api.github.com https://gist.githubusercontent.com",
        "font-src 'self'",
        // Kilit ekranında süren geri sayım cihazda üretilen bir ses dosyasıdır (ADR-0011).
        "media-src 'self' blob:",
        "base-uri 'none'",
        "form-action 'none'",
        "object-src 'none'",
      ],
    },
  },
});
