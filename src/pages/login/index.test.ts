import { flushPromises, mount } from '@vue/test-utils'
import axiosClient from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import LoginPage from './index.vue'
import { getAuthUser, login } from '~/api/auth'

vi.mock('~/api/auth')

const getUser = vi.mocked(getAuthUser)
const loginApi = vi.mocked(login)
const axios = Object.assign(axiosClient.create(), {
  $get: vi.fn(),
  $post: vi.fn(),
  $patch: vi.fn(),
})

describe('login page', () => {
  beforeEach(() => {
    localStorage.clear()
    delete axios.defaults.headers.common.Authorization
    vi.clearAllMocks()
    vi.stubGlobal('defineNuxtPlugin', (plugin: unknown) => plugin)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  async function setup() {
    const navigateTo = vi.fn()
    vi.stubGlobal('definePageMeta', vi.fn())
    vi.stubGlobal('navigateTo', navigateTo)

    const plugin = (await import('~/plugins/auth')).default
    if (!plugin || typeof plugin.setup !== 'function') {
      throw new Error('Auth plugin setup is not defined')
    }

    const result = await plugin.setup({
      $axios: axios,
    } as unknown as Parameters<typeof plugin.setup>[0])
    const auth =
      result && 'provide' in result ? result.provide?.auth : undefined
    if (!auth) {
      throw new Error('Auth plugin did not provide auth')
    }

    vi.stubGlobal('useNuxtApp', () => ({ $auth: auth }))

    const wrapper = mount(LoginPage, {
      global: {
        stubs: {
          NuxtLink: true,
        },
      },
    })

    return { wrapper, auth, navigateTo }
  }

  it('shows required-field errors and does not invoke login with empty fields', async () => {
    const { wrapper } = await setup()

    await wrapper.find('form').trigger('submit')

    expect(wrapper.findAll('.error')).toHaveLength(2)
    expect(wrapper.text().match(/Field is required/g)).toHaveLength(2)
    expect(loginApi).not.toHaveBeenCalled()
  })

  it('submits the entered credentials to the auth plugin', async () => {
    loginApi.mockResolvedValue({
      access_token: 'access-token',
      refresh_token: 'refresh-token',
    })
    getUser.mockResolvedValue({ email: 'user@example.com' })
    const { wrapper, auth, navigateTo } = await setup()
    await wrapper.get('#email').setValue('user@example.com')
    await wrapper.get('#password').setValue('secret')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(loginApi).toHaveBeenCalledWith({
      username: 'user@example.com',
      password: 'secret',
    })
    expect(getUser).toHaveBeenCalledOnce()
    expect(auth.$state.user).toEqual({ email: 'user@example.com' })
    expect(navigateTo).toHaveBeenCalledWith('/movies')
    expect(wrapper.text()).not.toContain('Field is required')
  })

  it('shows a visible API error message when login fails', async () => {
    loginApi.mockRejectedValue(
      Object.assign(new Error('Invalid credentials'), {
        isAxiosError: true,
        response: { data: { message: 'Invalid email or password' } },
      })
    )
    const { wrapper } = await setup()
    await wrapper.get('#email').setValue('user@example.com')
    await wrapper.get('#password').setValue('wrong-password')

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.find('.errors').text()).toBe('Invalid email or password')
  })
})
