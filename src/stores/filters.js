import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useFiltersStore = defineStore('filters', () => {
  const rating = ref(null)
  const types = ref(null)
  const director = ref(null)
  const first_letter = ref(null)

  const values = computed(() => ({
    rating: rating.value,
    types: types.value,
    director: director.value,
    first_letter: first_letter.value,
  }))

  function saveValues(data) {
    rating.value = data.rating || null
    types.value = data.types || null
    director.value = data.director || null
  }

  return { rating, types, director, first_letter, values, saveValues }
})
