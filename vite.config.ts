import { defineConfig } from 'vite'
export default defineConfig({
  base: '/house-of-the-future/',
  build: { target: 'es2022', chunkSizeWarningLimit: 1100 },
})
