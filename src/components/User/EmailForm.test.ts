import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { updateUserEmail } from '~/api/user'
import EmailForm from './EmailForm.vue'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/user')

const updateEmail = vi.mocked(updateUserEmail)

describe('EmailForm', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    updateEmail.mockReset()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function mountForm() {
    const auth = {
      $state: { user: { email: 'old@example.com' } },
      fetchUser: vi.fn(),
    }
    createNuxtAppStub({ auth })
    return { wrapper: mount(EmailForm), auth }
  }

  it('updates the email and refreshes the authenticated user after success', async () => {
    updateEmail.mockResolvedValueOnce({ data: {} })
    const { wrapper, auth } = mountForm()

    await wrapper.get('input[type="email"]').setValue('new@example.com')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(updateEmail).toHaveBeenCalledWith({ email: 'new@example.com' })
    expect(auth.fetchUser).toHaveBeenCalledOnce()
    expect(wrapper.get('button[type="submit"]').classes()).not.toContain(
      'loading'
    )
  })

  it('shows API validation feedback when the email update fails', async () => {
    updateEmail.mockRejectedValueOnce(
      Object.assign(new Error('Request failed'), {
        isAxiosError: true,
        response: {
          data: {
            message: 'Validation failed',
            errors: { email: ['The email has already been taken'] },
          },
        },
      })
    )
    const { wrapper, auth } = mountForm()

    await wrapper.get('input[type="email"]').setValue('taken@example.com')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('email')
    expect(wrapper.text()).toContain('The email has already been taken')
    expect(auth.fetchUser).not.toHaveBeenCalled()
    expect(wrapper.get('button[type="submit"]').classes()).not.toContain(
      'loading'
    )
  })
})
