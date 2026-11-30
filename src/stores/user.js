import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', () => {
  const { $axios } = useNuxtApp()

  async function updateSettings(data) {
    await $axios.patch('/api/user-options', data)
  }

  async function updateEmail(data) {
    try {
      const { data: responseData } = await $axios.patch('/api/user-email', data)
      return responseData
    } catch (error) {
      if (error.response) return error.response
      throw error
    }
  }

  async function updatePassword(data) {
    try {
      const { data: responseData } = await $axios.patch(
        '/api/user-password',
        data
      )
      return responseData
    } catch (error) {
      if (error.response) return error.response
      throw error
    }
  }

  return { updateSettings, updateEmail, updatePassword }
})
