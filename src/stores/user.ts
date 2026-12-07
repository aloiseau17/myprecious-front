import { defineStore } from 'pinia'
import { FetchError } from 'ofetch'
import {
  updateUserEmail,
  updateUserOptions,
  updateUserPassword,
} from '~/api/user'
import type { UserOptions, UserPasswordUpdate } from '~/types/user'

export const useUserStore = defineStore('user', () => {
  async function updateSettings(data: UserOptions) {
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

  async function updatePassword(data: UserPasswordUpdate) {
    try {
      return await updateUserPassword(data)
    } catch (error: unknown) {
      if (error instanceof FetchError) return error.data
      throw error
    }
  }

  return { updateSettings, updateEmail, updatePassword }
})
