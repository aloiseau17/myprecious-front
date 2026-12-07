import { defineStore } from 'pinia'
import { FetchError } from 'ofetch'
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
      if (error instanceof FetchError) return error.data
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
      if (error instanceof FetchError) return error.data
      throw error
    }
  }

  return { updateSettings, updateEmail, updatePassword }
})
