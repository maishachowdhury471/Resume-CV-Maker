import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    // PWA (Maisha, 2026-12-01): makes the site installable from Chrome on
    // Android — the browser offers "Install", and the home-screen icon opens
    // the site fullscreen (standalone). This is NOT a Play Store app, and the
    // site still needs internet for sign-in and saved data, so there is no
    // offline fallback page and no offline claim anywhere.
    VitePWA({
      // New deploys reach installed users automatically.
      registerType: 'autoUpdate',
      includeAssets: [
        'favicon.svg',
        'apple-touch-icon.png',
        'icon-192.png',
        'icon-512.png',
        'icon-192-maskable.png',
        'icon-512-maskable.png',
      ],
      manifest: {
        name: 'Resume CV Maker BD',
        short_name: 'CV Maker',
        description:
          'Free CV and Resume Maker for university students and freshers in Bangladesh. Build a professional CV or resume step by step with 20 templates, download as PDF.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#0b3d22',
        background_color: '#faf8f1',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icon-192-maskable.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
          { src: '/icon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Precache the app shell only (static assets). Never cache
        // Firestore or other API responses.
        globPatterns: ['**/*.{js,css,html,ico,png,svg,webmanifest}'],
        // The main bundle is ~2.4 MB (pdf.js etc.) — above Workbox's
        // default 2 MiB precache limit, so raise it to 3 MiB.
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
})
