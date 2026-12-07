import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { MovieRating } from '~/types/movie'

export const useFiltersStore = defineStore('filters', () => {
  const rating = ref<MovieRating | null>(null)
  const types = ref<string | null>(null)
  const director = ref<string | null>(null)
  const first_letter = ref<string | null>(null)

  const values = computed(() => ({
    rating: rating.value,
    types: types.value,
    director: director.value,
    first_letter: first_letter.value,
  }))

  function saveValues(data: Record<string, string>) {
    rating.value =
      data.rating === 'fantastic' || data.rating === 'bad' ? data.rating : null
    types.value = data.types || null
    director.value = data.director || null
    first_letter.value = data.first_letter || null
  }

  return { rating, types, director, first_letter, values, saveValues }
})
