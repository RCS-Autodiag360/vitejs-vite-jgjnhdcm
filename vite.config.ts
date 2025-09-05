import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "AutoDiag360",
        short_name: "AutoDiag",
        start_url: ".",
        display: "standalone",
        background_color: "#ffffff",
        description: "Application de diagnostic automobile",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" }
        ]
      }
    })
  ]
});

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'robots.txt'],
      manifest: {
        name: 'AutoDiag360',
        short_name: 'AutoDiag',
        description: 'Diagnostic automobile — client, véhicule, contrôle et PDF',
        theme_color: '#2563eb',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        icons: [
          { src: '/logos/generic.png', sizes: '192x192', type: 'image/png' },
          { src: '/logos/generic.png', sizes: '512x512', type: 'image/png' }
        ]
      }
    })
  ],
})
