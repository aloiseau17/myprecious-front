import { onBeforeUnmount, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'
import { useFiltersStore } from '~/stores/filters'
import { useMoviesStore } from '~/stores/movies'
import { useNavigationStore } from '~/stores/navigation'

export function useManageMovieList(defaultParams) {
  const filtersStore = useFiltersStore()
  const moviesStore = useMoviesStore()
  const navigationStore = useNavigationStore()
  const route = useRoute()

  async function filterMovies(data, newFirstRandom = false) {
    const params = Object.assign({}, defaultParams, data)

    return await moviesStore.fetchMovies({
      params,
      newFirstRandom,
      listPath: route.path,
    })
  }

  function handleScroll() {
    const bottomOfWindow =
      document.documentElement.scrollTop + window.innerHeight ===
      document.documentElement.offsetHeight

    if (!bottomOfWindow) return

    const filterValues = filtersStore.values
    const params = Object.assign({}, defaultParams, filterValues)

    moviesStore.fetchNextPage({ params })
  }

  onMounted(() => window.addEventListener('scroll', handleScroll))
  onBeforeUnmount(() => window.removeEventListener('scroll', handleScroll))

  onBeforeRouteLeave((to, from) => {
    navigationStore.savePage({
      path: from.path,
      query: undefined,
    })
  })

  return { filterMovies }
}
