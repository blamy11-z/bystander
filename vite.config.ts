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
        // Everything, including the pose model, its WASM runtime and the recorded voice, so it all works offline.
        globPatterns: ['**/*.{js,css,html,wasm,task,png,svg,webmanifest,webm,mp4,mp3,woff2}'],
        maximumFileSizeToCacheInBytes: 20_000_000,
        navigateFallback: '/bystander/index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: { environment: 'jsdom', include: ['tests/**/*.test.ts'] },
});
