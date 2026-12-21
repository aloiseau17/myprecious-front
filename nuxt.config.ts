import { resolve } from 'node:path'
import dotenv from 'dotenv'

dotenv.config({ path: resolve(process.cwd(), '.env.dev'), quiet: true })

const uploadSentrySourceMaps = process.env.SENTRY_UPLOAD_SOURCE_MAPS === 'true'

if (uploadSentrySourceMaps && !process.env.SENTRY_AUTH_TOKEN) {
  throw new Error(
    'SENTRY_AUTH_TOKEN is required when SENTRY_UPLOAD_SOURCE_MAPS is enabled.'
  )
}

if (!uploadSentrySourceMaps) {
  // The Sentry build plugins also read this variable directly from process.env.
  delete process.env.SENTRY_AUTH_TOKEN
}

export default defineNuxtConfig({
  compatibilityDate: '2026-12-07',
  ssr: false,
  srcDir: 'src/',
  dir: {
    app: '.',
    public: 'src/static',
  },

  modules: ['@pinia/nuxt', '@sentry/nuxt/module'],

  app: {
    head: {
      title: 'myprecious-front',
      meta: [
        { charset: 'utf-8' },
        {
          name: 'viewport',
          content: 'width=device-width, initial-scale=1',
        },
        {
          name: 'description',
          content: 'Front application working with My Precious API',
        },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },

  css: ['normalize.css', '@/assets/scss/main.scss'],

  runtimeConfig: {
    public: {
      appUrl: process.env.APP_URL,
      appLang: process.env.APP_LANG,
      apiUrl: process.env.API_URL,
      posterStorageUrl: process.env.POSTER_STORAGE_URL,
      tmdbUrl: process.env.TMDB_URL,
      tmdbKey: process.env.TMDB_KEY,
      tmdbImagePath: process.env.TMDB_IMAGE_PATH,
      sentry: {
        dsn: process.env.NUXT_PUBLIC_SENTRY_DSN,
      },
    },
  },

  sentry: {
    org: process.env.SENTRY_ORG,
    project: 'myprecious-front',
    authToken: uploadSentrySourceMaps
      ? process.env.SENTRY_AUTH_TOKEN
      : undefined,
  },

  sourcemap: {
    client: 'hidden',
  },

  vite: {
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
  },

  devServer: {
    host: '0.0.0.0',
  },
})
