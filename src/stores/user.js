import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
  actions: {
    async updateSettings(data) {
      const { $axios } = useNuxtApp()
      await $axios.patch('/api/user-options', data)
    },
    async updateEmail(data) {
      const { $axios } = useNuxtApp()
      try {
        const { data: responseData } = await $axios.patch(
          '/api/user-email',
          data
        )
        return responseData
      } catch (error) {
        if (error.response) return error.response
        throw error
      }
    },
    async updatePassword(data) {
      const { $axios } = useNuxtApp()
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
    },
  },
})
