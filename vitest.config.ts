import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [vue()],
  publicDir: fileURLToPath(new URL('./src/static', import.meta.url)),
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `
          @use "@/assets/scss/abstracts/_variables.scss" as *;
          @use "@/assets/scss/abstracts/_placeholders.scss" as *;
          @use "@/assets/scss/abstracts/_mixins.scss" as *;
        `,
      },
    },
  },
  test: {
    environment: 'jsdom',
  },
})
