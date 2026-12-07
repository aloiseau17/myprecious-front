import { $fetch } from 'ofetch'

export default defineNuxtPlugin({
  name: 'api',
  setup() {
    const config = useRuntimeConfig()
    const authToken = useState<string | null>('auth-token', () => null)
    const api = $fetch.create({
      baseURL: config.public.apiUrl,
      retry: 0,
      headers: { Accept: 'application/json' },
      onRequest({ options }) {
        if (authToken.value) {
          options.headers.set('Authorization', authToken.value)
        }
      },
    })

    return {
      provide: {
        api,
      },
    }
  },
})
