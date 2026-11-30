import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { LocationQueryRaw } from 'vue-router'

export const useNavigationStore = defineStore('navigation', () => {
  const previousQuery = ref<LocationQueryRaw | undefined>()
  const previousPath = ref('/movies')

  const savedPage = computed(() => ({
    path: previousPath.value,
    query: previousQuery.value,
  }))

  function savePage(data: { path: string; query?: LocationQueryRaw }) {
    previousQuery.value = data.query
    previousPath.value = data.path
  }

  return { previousQuery, previousPath, savedPage, savePage }
})
