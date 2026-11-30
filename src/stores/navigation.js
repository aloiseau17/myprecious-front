import { defineStore } from 'pinia'

export const useNavigationStore = defineStore('navigation', {
  state: () => ({
    previousQuery: null,
    previousPath: '/movies',
  }),

  getters: {
    savedPage: (state) => ({
      path: state.previousPath,
      query: state.previousQuery,
    }),
  },

  actions: {
    savePage(data) {
      this.previousQuery = data.query
      this.previousPath = data.path
    },
  },
})
