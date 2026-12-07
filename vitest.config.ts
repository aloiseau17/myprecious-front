import { fileURLToPath, URL } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

const srcDir = fileURLToPath(new URL('./src', import.meta.url))

export default defineConfig({
  plugins: [vue()],
  publicDir: fileURLToPath(new URL('./src/static', import.meta.url)),
  resolve: {
    alias: {
      '@': srcDir,
      '~': srcDir,
    },
  },
  define: {
    'import.meta.client': 'true',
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
    coverage: {
      include: ['src/**/*.{ts,vue}'],
    },
  },
})
