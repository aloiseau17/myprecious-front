import { defineStore } from 'pinia'
import { isAxiosError } from 'axios'
import {
  updateUserEmail,
  updateUserOptions,
  updateUserPassword,
} from '~/api/user'

export const useUserStore = defineStore('user', () => {
  async function updateSettings(data: Record<string, string>) {
    await updateUserOptions(data)
  }

  async function updateEmail(data: { email: string }) {
    try {
      return await updateUserEmail(data)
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
      return await updateUserPassword(data)
    } catch (error: unknown) {
      if (isAxiosError(error) && error.response) return error.response
      throw error
    }
  }

  return { updateSettings, updateEmail, updatePassword }
})
