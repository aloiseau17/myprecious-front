import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useNavigationStore = defineStore('navigation', () => {
  const previousQuery = ref(null)
  const previousPath = ref('/movies')

  const savedPage = computed(() => ({
    path: previousPath.value,
    query: previousQuery.value,
  }))

  function savePage(data) {
    previousQuery.value = data.query
    previousPath.value = data.path
  }

  return { previousQuery, previousPath, savedPage, savePage }
})
