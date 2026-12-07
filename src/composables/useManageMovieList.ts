import { onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useFiltersStore } from '~/stores/filters'
import { useMoviesStore } from '~/stores/movies'
import type { MovieSearchParams } from '~/types/movie'
import { useNavigationStore } from '~/stores/navigation'

export function useManageMovieList(defaultParams: MovieSearchParams) {
  const filtersStore = useFiltersStore()
  const moviesStore = useMoviesStore()
  const navigationStore = useNavigationStore()
  const route = useRoute()

  async function filterMovies(data: MovieSearchParams, newFirstRandom = false) {
    const params = { ...defaultParams, ...data }

    const result = await moviesStore.fetchMovies({
      params,
      newFirstRandom,
      listPath: route.path,
    })

    if (!moviesStore.searchError) window.scrollTo({ top: 0 })

    return result
  }

  async function loadNextPage() {
    const filterValues = filtersStore.values
    const params = { ...defaultParams, ...filterValues }

    await moviesStore.fetchNextPage({ params })
  }

  onMounted(() => window.scrollTo({ top: 0 }))

  onBeforeRouteLeave((to, from) => {
    navigationStore.savePage({
      path: from.path,
      query: undefined,
    })
  })

  return { filterMovies, loadNextPage }
}
