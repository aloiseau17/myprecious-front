import { vi } from 'vitest'
import type { Mock } from 'vitest'
import type { Auth } from '~/types/auth'

interface CreateNuxtAppStubOptions {
  api?: Mock
  auth?: Auth
  runtimeConfig?: unknown
  route?: () => unknown
}

export function createNuxtAppStub({
  api = vi.fn(),
  auth = { $state: { user: null } },
  runtimeConfig = { public: {} },
  route = () => ({ path: '/' }),
}: CreateNuxtAppStubOptions) {
  vi.stubGlobal('useNuxtApp', () => ({ $api: api, $auth: auth }))
  vi.stubGlobal('useRuntimeConfig', () => runtimeConfig)
  vi.stubGlobal('useRoute', route)
  vi.stubGlobal(
    'callOnce',
    async (_key: string, callback: () => Promise<unknown>) => callback()
  )
}
