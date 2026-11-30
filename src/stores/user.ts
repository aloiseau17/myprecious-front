import { defineStore } from 'pinia'
import { isAxiosError } from 'axios'

export const useUserStore = defineStore('user', () => {
  const { $axios } = useNuxtApp()

  async function updateSettings(data: Record<string, string>) {
    await $axios.patch('/api/user-options', data)
  }

  async function updateEmail(data: { email: string }) {
    try {
      const { data: responseData } = await $axios.patch('/api/user-email', data)
      return responseData
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response) return error.response
      throw error
    }
  }

  async function updatePassword(data: {
    old_password: string | null
    password: string | null
    password_confirmation: string | null
  }) {
    try {
      const { data: responseData } = await $axios.patch(
        '/api/user-password',
        data
      )
      return responseData
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response) return error.response
      throw error
    }
  }

  return { updateSettings, updateEmail, updatePassword }
})
