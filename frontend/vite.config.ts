/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor chunks so app deploys don't invalidate library caches.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined
          if (/[\\/](recharts|d3-[^\\/]+|victory-vendor|es-toolkit|immer|@reduxjs|redux|reselect)[\\/]/.test(id)) return "vendor-charts"
          if (/[\\/](radix-ui|@radix-ui|cmdk|sonner|@floating-ui)[\\/]/.test(id)) return "vendor-ui"
          if (/[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(id)) return "vendor-react"
          if (/[\\/]lucide-react[\\/]/.test(id)) return "vendor-icons"
          return "vendor"
        },
      },
    },
  },
  server: {
    port: 5173,
    // FastAPI backend (uvicorn app.main:app --port 8000).
    proxy: { '/api': { target: process.env.VITE_DEV_API_PROXY_TARGET ?? 'http://localhost:8000', changeOrigin: true } },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
