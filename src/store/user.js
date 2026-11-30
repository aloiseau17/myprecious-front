export const actions = {
  async updateSettings({ rootState }, data) {
    await rootState.dependencies.axios.patch('/api/user-options', data)
  },
  async updateEmail({ rootState }, data) {
    try {
      const { data: responseData } = await rootState.dependencies.axios.patch(
        '/api/user-email',
        data
      )
      return responseData
    } catch (error) {
      if (error.response) return error.response
      throw error
    }
  },
  async updatePassword({ rootState }, data) {
    try {
      const { data: responseData } = await rootState.dependencies.axios.patch(
        '/api/user-password',
        data
      )
      return responseData
    } catch (error) {
      if (error.response) return error.response
      throw error
    }
  },
}
