import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

function setDefaultParams(params, defaultParams, auth) {
  const mergedParams = Object.assign({}, defaultParams, params)
  const userOptions = auth.$state.user?.user_options

  if (!mergedParams.order)
    mergedParams.order = userOptions ? userOptions.list_order : null
  if (!mergedParams.order_by)
    mergedParams.order_by = userOptions ? userOptions.list_order_by : null

  return mergedParams
}

export const useMoviesStore = defineStore('movies', () => {
  const { $axios, $auth } = useNuxtApp()
  const currentPage = ref(0)
  const defaultParams = ref({})
  const firstRewatch = ref(null)
  const lastPage = ref(1)
  const listPath = ref(null)
  const movies = ref([])

  const hasMovies = computed(() => movies.value.length > 0)
  const moviesWithRewatch = computed(
    () =>
      (withRewatch = false) =>
        withRewatch && firstRewatch.value
          ? [firstRewatch.value, ...movies.value]
          : movies.value
  )

  async function fetchFirstRandomFantasticMovies() {
    movies.value = []

    const { data: res } = await $axios.get('/api/movies/search', {
      params: {
        number: 1,
        seen: 1,
        rating: 'fantastic',
        random: '1',
      },
    })

    if (!res.data?.length) return
    defaultParams.value.not_in = [res.data[0].id]
    firstRewatch.value = res.data[0]
  }

  async function fetchMovies(data) {
    let params = Object.assign({}, data.params)

    if (data.newFirstRandom) {
      await fetchFirstRandomFantasticMovies()
      params.number = params.number - 1
    } else {
      defaultParams.value.not_in = []
      firstRewatch.value = null
    }

    params = setDefaultParams(params, defaultParams.value, $auth)

    const { data: res } = await $axios.get('/api/movies/search', { params })
    currentPage.value = 1

    if (!res.data) {
      lastPage.value = 1
      movies.value = []
    } else {
      lastPage.value = res.last_page
      movies.value = res.data
    }

    listPath.value = data.listPath

    return res.data
  }

  async function fetchNextPage(data) {
    let params = Object.assign({}, data.params)
    params = setDefaultParams(params, defaultParams.value, $auth)

    if (currentPage.value >= lastPage.value) return

    params.page = currentPage.value + 1

    const { data: res } = await $axios.get('/api/movies/search', { params })
    if (!res.data) return

    currentPage.value = res.current_page
    lastPage.value = res.last_page
    movies.value = movies.value.concat(res.data)
  }

  async function filterMovies(params) {
    const { data: res } = await $axios.get('/api/movies/search', { params })

    defaultParams.value.not_in = []
    firstRewatch.value = null
    currentPage.value = res.current_page
    lastPage.value = res.last_page
    movies.value = res.data
  }

  function resetMoviesList() {
    currentPage.value = 0
    lastPage.value = 1
    listPath.value = null
    movies.value = []
  }

  return {
    currentPage,
    defaultParams,
    firstRewatch,
    lastPage,
    listPath,
    movies,
    hasMovies,
    moviesWithRewatch,
    fetchFirstRandomFantasticMovies,
    fetchMovies,
    fetchNextPage,
    filterMovies,
    resetMoviesList,
  }
})
