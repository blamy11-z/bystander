import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/bystander/',
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['icons/icon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: 'Bystander — first aid coach',
        short_name: 'Bystander',
        description: 'Hands-free first aid: voice-guided steps, a camera CPR coach and the right emergency number. Works offline.',
        lang: 'en',
        start_url: '/bystander/',
        scope: '/bystander/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        categories: ['health', 'medical', 'education'],
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Everything, including the pose model and its WASM runtime, so it all works offline.
        globPatterns: ['**/*.{js,css,html,wasm,task,png,svg,webmanifest,webm,mp4,woff2}'],
        maximumFileSizeToCacheInBytes: 20_000_000,
        navigateFallback: '/bystander/index.html',
        cleanupOutdatedCaches: true,
        // The recorded voice is 8 languages × ~70 phrases: only the chosen language is saved
        // (src/voice/cache.ts fills this cache); the rest is fetched when needed and kept.
        runtimeCaching: [{
          urlPattern: ({ url }) => url.pathname.includes('/voice/') && url.pathname.endsWith('.mp3'),
          handler: 'CacheFirst',
          options: { cacheName: 'bystander-voice' },
        }],
      },
    }),
  ],
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
});
