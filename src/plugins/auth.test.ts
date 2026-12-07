import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import axiosClient from 'axios'
import { getAuthUser, login, logout, refreshLogin } from '~/api/auth'

vi.mock('~/api/auth')

const getUser = vi.mocked(getAuthUser)
const loginApi = vi.mocked(login)
const logoutApi = vi.mocked(logout)
const refresh = vi.mocked(refreshLogin)
const storageKey = 'myprecious.auth'

const axios = Object.assign(axiosClient.create(), {
  $get: vi.fn(),
  $post: vi.fn(),
  $patch: vi.fn(),
})

describe('authentication plugin', () => {
  let navigateTo: ReturnType<typeof vi.fn>

  beforeAll(async () => {
    vi.stubGlobal('defineNuxtPlugin', (plugin: unknown) => plugin)
  })

  beforeEach(() => {
    localStorage.clear()
    delete axios.defaults.headers.common.Authorization
    vi.clearAllMocks()
    navigateTo = vi.fn()
    vi.stubGlobal('navigateTo', navigateTo)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function initializeAuth() {
    const plugin = (await import('./auth')).default
    if (!plugin || typeof plugin.setup !== 'function') {
      throw new Error('Auth plugin setup is not defined')
    }

    const result = await plugin.setup({
      $axios: axios,
    } as unknown as Parameters<typeof plugin.setup>[0])
    if (!result || !('provide' in result) || !result.provide?.auth) {
      throw new Error('Auth plugin did not provide auth')
    }

    return result.provide.auth
  }

  it('stores login tokens, loads the user, and navigates to movies', async () => {
    const user = { email: 'user@example.com' }
    loginApi.mockResolvedValue({
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    })
    getUser.mockResolvedValue(user)

    const auth = await initializeAuth()
    const loggedInUser = await auth.loginWith('myprecious', {
      data: { username: 'user@example.com', password: 'secret' },
    })

    expect(loginApi).toHaveBeenCalledWith({
      username: 'user@example.com',
      password: 'secret',
    })
    expect(getUser).toHaveBeenCalledOnce()
    expect(loggedInUser).toEqual(user)
    expect(auth.$state.user).toEqual(user)
    expect(axios.defaults.headers.common.Authorization).toBe(
      'Bearer access-token'
    )
    expect(JSON.parse(localStorage.getItem(storageKey) ?? '')).toEqual({
      token: 'Bearer access-token',
      refreshToken: 'refresh-token',
    })
    expect(navigateTo).toHaveBeenCalledWith('/movies')
  })

  it('restores a valid saved session and loads its user', async () => {
    const user = { email: 'user@example.com' }
    localStorage.setItem(
      storageKey,
      JSON.stringify({ token: 'Bearer saved-token' })
    )
    getUser.mockResolvedValue(user)

    const auth = await initializeAuth()

    expect(axios.defaults.headers.common.Authorization).toBe(
      'Bearer saved-token'
    )
    expect(getUser).toHaveBeenCalledOnce()
    expect(auth.$state.user).toEqual(user)
  })

  it('clears a saved session when its refresh token is expired', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        token: 'Bearer expired-token',
        refreshToken: 'expired-refresh-token',
      })
    )
    refresh.mockRejectedValue(
      Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        response: { status: 401 },
      })
    )

    const auth = await initializeAuth()

    expect(refresh).toHaveBeenCalledWith('expired-refresh-token')
    expect(localStorage.getItem(storageKey)).toBeNull()
    expect(axios.defaults.headers.common.Authorization).toBeUndefined()
    expect(auth.$state.user).toBeNull()
    expect(getUser).not.toHaveBeenCalled()
  })

  it('clears a saved session when the user endpoint rejects its token', async () => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({ token: 'Bearer invalid-token' })
    )
    getUser.mockRejectedValue(
      Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        response: { status: 401 },
      })
    )

    const auth = await initializeAuth()

    expect(localStorage.getItem(storageKey)).toBeNull()
    expect(axios.defaults.headers.common.Authorization).toBeUndefined()
    expect(auth.$state.user).toBeNull()
  })

  it('removes malformed saved session data', async () => {
    localStorage.setItem(storageKey, '{invalid')

    await initializeAuth()

    expect(localStorage.getItem(storageKey)).toBeNull()
  })

  it('clears auth state and navigates to login on logout', async () => {
    loginApi.mockResolvedValue({ access_token: 'access-token' })
    getUser.mockResolvedValue({ email: 'user@example.com' })
    const auth = await initializeAuth()
    await auth.loginWith('myprecious', { data: {} })

    await auth.logout()

    expect(logoutApi).toHaveBeenCalledOnce()
    expect(auth.$state.user).toBeNull()
    expect(localStorage.getItem(storageKey)).toBeNull()
    expect(axios.defaults.headers.common.Authorization).toBeUndefined()
    expect(navigateTo).toHaveBeenLastCalledWith('/login')
  })
})
