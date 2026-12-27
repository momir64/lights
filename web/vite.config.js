import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [svelte()],
  build: { outDir: '../server/web', emptyOutDir: true },
  server: { proxy: { '/api': { target: process.env.LIGHTS_SERVER || 'http://localhost:100', changeOrigin: true, ws: true, rewriteWsOrigin: true } } }
})
