import { reactive } from 'vue'
import { isAxiosError } from 'axios'
import type { User } from '~/types/user'

const storageKey = 'myprecious.auth'

interface AuthTokens {
  access_token?: string
  refresh_token?: string
  expires_in?: number
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

export default defineNuxtPlugin({
  name: 'auth',
  dependsOn: ['axios'],
  async setup(nuxtApp) {
    const state = reactive<{ user: User | null }>({ user: null })
    const $axios = nuxtApp.$axios
    let token: string | null = null
    let refreshToken: string | null = null
    let refreshTimer: ReturnType<typeof setTimeout> | undefined

    function clearAuth(): void {
      token = null
      refreshToken = null
      state.user = null
      clearTimeout(refreshTimer)
      delete $axios.defaults.headers.common.Authorization
      if (import.meta.client) localStorage.removeItem(storageKey)
    }

    function setTokens(result: AuthTokens): void {
      if (typeof result.access_token !== 'string') {
        throw new Error('Login response did not include an access token')
      }

      token = `Bearer ${result.access_token}`
      refreshToken = result.refresh_token ?? null
      $axios.defaults.headers.common.Authorization = token

      if (import.meta.client) {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ token, refreshToken })
        )
      }

      clearTimeout(refreshTimer)
      if (result.expires_in && refreshToken) {
        refreshTimer = setTimeout(() => {
          refresh().catch((error: unknown) => {
            clearAuth()
            if (!isAxiosError(error) || error.response?.status !== 401) {
              console.error('Unable to refresh the authentication token', error)
            }
          })
        }, result.expires_in * 1000)
      }
    }

    async function refresh(): Promise<void> {
      if (!refreshToken) {
        clearAuth()
        return
      }

      const { data } = await $axios.post<AuthTokens>('/api/refresh-login', {
        refresh_token: refreshToken,
      })
      setTokens(data)
    }

    async function fetchUser(): Promise<User | null> {
      if (!token) {
        state.user = null
        return null
      }

      const { data } = await $axios.get<User>('/api/user')
      state.user = data
      return data
    }

    const auth = {
      $state: state,
      async loginWith(
        _strategy: string,
        { data }: { data: Record<string, unknown> }
      ): Promise<User | null> {
        clearAuth()
        const response = await $axios.post<AuthTokens>('/api/login', data)
        setTokens(response.data)
        const user = await fetchUser()
        await navigateTo('/movies')
        return user
      },
      async fetchUser() {
        return fetchUser()
      },
      async logout() {
        try {
          await $axios.post('/api/logout')
        } finally {
          clearAuth()
          await navigateTo('/login')
        }
      },
    }

    if (import.meta.client) {
      const savedSession = localStorage.getItem(storageKey)
      if (savedSession) {
        let session: unknown
        try {
          session = JSON.parse(savedSession)
        } catch (error: unknown) {
          if (!(error instanceof SyntaxError)) throw error
          localStorage.removeItem(storageKey)
        }

        if (isRecord(session) && typeof session.token === 'string') {
          token = session.token
          refreshToken =
            typeof session.refreshToken === 'string'
              ? session.refreshToken
              : null
          $axios.defaults.headers.common.Authorization = token

          if (refreshToken) {
            try {
              await refresh()
            } catch (error: unknown) {
              clearAuth()
              if (!isAxiosError(error) || error.response?.status !== 401)
                throw error
            }
          }

          if (token) {
            try {
              await fetchUser()
            } catch (error: unknown) {
              if (!isAxiosError(error) || error.response?.status !== 401)
                throw error
              clearAuth()
            }
          }
        } else {
          localStorage.removeItem(storageKey)
        }
      }
    }

    return {
      provide: {
        auth,
      },
    }
  },
})
