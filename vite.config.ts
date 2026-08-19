import { defineConfig, defaultExclude } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      // injectManifest (custom src/sw.ts) instead of the auto-generated
      // service worker — needed to add a `push` event handler for Web Push.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
      },
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'og-image.png', 'fonts/*.woff2', 'icons/*.png'],
      manifest: {
        name: 'Sabeel - Your Path to Allah',
        short_name: 'Sabeel',
        description: 'Quran, Salah, Zakat, and Zikr — your year-round Islamic companion',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        display_override: ['standalone', 'browser'],
        orientation: 'portrait',
        theme_color: '#1a472a',
        background_color: '#0d1f12',
        lang: 'en',
        dir: 'rtl',
        categories: ['lifestyle', 'productivity', 'religion'],
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
        shortcuts: [
          { name: 'Quran', short_name: 'Quran', url: '/app/quran' },
          { name: 'Salah', short_name: 'Salah', url: '/app/prayer' },
          { name: 'Zakat', short_name: 'Zakat', url: '/app/zakat' },
          { name: 'Zikr', short_name: 'Zikr', url: '/app/adhkar' },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    // fake-indexeddb/auto must be in setupFiles (not just imported in tests)
    // for dexie-react-hooks useLiveQuery to work correctly in test environment.
    // ./src/test/setup.ts replaces Node's built-in (non-functional in this
    // environment) localStorage with a working in-memory polyfill.
    setupFiles: ['fake-indexeddb/auto', './src/test/setup.ts'],
    // supabase/functions/** are Deno edge functions with their own Deno.test
    // files (jsr: imports, Deno globals) — run via `deno test`, not Vitest.
    exclude: [...defaultExclude, 'supabase/functions/**'],
  },
})
