import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  // Adres na GitHub Pages: https://<użytkownik>.github.io/HabitTracker/
  // Zmiana adresu po instalacji na telefonie oznacza utratę dostępu do danych.
  base: '/HabitTracker/',
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    VitePWA({
      // Rejestracją i odświeżaniem strony zajmuje się src/updates.ts.
      injectRegister: false,
      workbox: { skipWaiting: true, clientsClaim: true },
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'HabitTracker',
        short_name: 'Habits',
        description: 'Zbieraj punkty za codzienne czynności.',
        lang: 'pl',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0d0f16',
        theme_color: '#0d0f16',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
});
