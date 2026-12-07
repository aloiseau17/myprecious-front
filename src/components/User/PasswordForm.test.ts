import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { updateUserPassword } from '~/api/user'
import PasswordForm from './PasswordForm.vue'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/user')

const updatePassword = vi.mocked(updateUserPassword)

describe('PasswordForm', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    updatePassword.mockReset()
    createNuxtAppStub({})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows API validation feedback when the password update fails', async () => {
    updatePassword.mockRejectedValueOnce(
      Object.assign(new Error('Request failed'), {
        isAxiosError: true,
        response: {
          data: {
            message: 'Validation failed',
            errors: { old_password: ['The old password is incorrect'] },
          },
        },
      })
    )
    const wrapper = mount(PasswordForm)

    await wrapper.get('#old_password').setValue('incorrect')
    await wrapper.get('#new_password').setValue('new-secret')
    await wrapper.get('#password_confirmation').setValue('new-secret')
    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(updatePassword).toHaveBeenCalledWith({
      old_password: 'incorrect',
      password: 'new-secret',
      password_confirmation: 'new-secret',
    })
    expect(wrapper.text()).toContain('old_password')
    expect(wrapper.text()).toContain('The old password is incorrect')
    expect(wrapper.get('button[type="submit"]').classes()).not.toContain(
      'loading'
    )
  })
})
