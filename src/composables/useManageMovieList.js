import { onBeforeUnmount, onMounted } from 'vue'
import { onBeforeRouteLeave } from 'vue-router'

export function useManageMovieList(defaultParams) {
  const { $store } = useNuxtApp()
  const route = useRoute()

  async function filterMovies(data, newFirstRandom = false) {
    const params = Object.assign({}, defaultParams, data)

    return await $store.dispatch('movies/fetchMovies', {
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

    const filterValues = $store.getters['filters/getValues']
    const params = Object.assign({}, defaultParams, filterValues)

    $store.dispatch('movies/fetchNextPage', {
      params,
    })
  }

  onMounted(() => window.addEventListener('scroll', handleScroll))
  onBeforeUnmount(() => window.removeEventListener('scroll', handleScroll))

  onBeforeRouteLeave((to, from) => {
    $store.dispatch('navigation/savePage', {
      path: from.path,
      query: undefined,
    })
  })

  return { filterMovies }
}
