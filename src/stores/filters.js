import { defineStore } from 'pinia'

export const useFiltersStore = defineStore('filters', {
  state: () => ({
    rating: null,
    types: null,
    director: null,
    first_letter: null,
  }),

  getters: {
    values: (state) => ({
      rating: state.rating,
      types: state.types,
      director: state.director,
      first_letter: state.first_letter,
    }),
  },

  actions: {
    saveValues(data) {
      this.rating = data.rating || null
      this.types = data.types || null
      this.director = data.director || null
    },
  },
})
