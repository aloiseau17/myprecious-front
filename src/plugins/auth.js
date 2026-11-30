import { reactive } from 'vue'

const storageKey = 'myprecious.auth'

export default defineNuxtPlugin({
  name: 'auth',
  dependsOn: ['axios'],
  async setup(nuxtApp) {
    const state = reactive({ user: null })
    const $axios = nuxtApp.$axios
    let token = null
    let refreshToken = null
    let refreshTimer

    function clearAuth() {
      token = null
      refreshToken = null
      state.user = null
      clearTimeout(refreshTimer)
      delete $axios.defaults.headers.common.Authorization
      if (import.meta.client) localStorage.removeItem(storageKey)
    }

    function setTokens(result) {
      if (!result.access_token) {
        throw new Error('Login response did not include an access token')
      }

      token = `Bearer ${result.access_token}`
      refreshToken = result.refresh_token || null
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
          refresh().catch((error) => {
            clearAuth()
            if (error.response?.status !== 401) {
              console.error('Unable to refresh the authentication token', error)
            }
          })
        }, result.expires_in * 1000)
      }
    }

    async function refresh() {
      if (!refreshToken) {
        clearAuth()
        return
      }

      const { data } = await $axios.post('/api/refresh-login', {
        refresh_token: refreshToken,
      })
      setTokens(data)
    }

    async function fetchUser() {
      if (!token) {
        state.user = null
        return null
      }

      const { data } = await $axios.get('/api/user')
      state.user = data
      return data
    }

    const auth = {
      $state: state,
      async loginWith(_strategy, { data }) {
        clearAuth()
        const response = await $axios.post('/api/login', data)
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
        let session
        try {
          session = JSON.parse(savedSession)
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error
          localStorage.removeItem(storageKey)
        }

        if (typeof session?.token === 'string') {
          token = session.token
          refreshToken =
            typeof session.refreshToken === 'string'
              ? session.refreshToken
              : null
          $axios.defaults.headers.common.Authorization = token

          if (refreshToken) {
            try {
              await refresh()
            } catch (error) {
              clearAuth()
              if (error.response?.status !== 401) throw error
            }
          }

          if (token) {
            try {
              await fetchUser()
            } catch (error) {
              if (error.response?.status !== 401) throw error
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
