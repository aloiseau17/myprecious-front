import { vi } from 'vitest'
import type { Mock } from 'vitest'
import type { Auth } from '~/types/auth'

interface CreateNuxtAppStubOptions {
  axios?: { get: Mock }
  auth?: Auth
  runtimeConfig?: unknown
  route?: () => unknown
}

export function createNuxtAppStub({
  axios = { get: vi.fn() },
  auth = { $state: { user: null } },
  runtimeConfig = { public: {} },
  route = () => ({ path: '/' }),
}: CreateNuxtAppStubOptions) {
  vi.stubGlobal('useNuxtApp', () => ({ $axios: axios, $auth: auth }))
  vi.stubGlobal('useRuntimeConfig', () => runtimeConfig)
  vi.stubGlobal('useRoute', route)
  vi.stubGlobal(
    'callOnce',
    async (_key: string, callback: () => Promise<unknown>) => callback()
  )
}
