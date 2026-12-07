import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { searchMovies } from '~/api/movies'
import type { Movie } from '~/types/movie'
import type { MovieSearchParams } from '~/types/movie'
import type { Auth } from '~/types/auth'

function setDefaultParams(
  params: MovieSearchParams,
  defaultParams: MovieSearchParams,
  auth: Auth
): MovieSearchParams {
  const mergedParams: MovieSearchParams = { ...defaultParams, ...params }
  const userOptions = auth.$state.user?.user_options

  if (!mergedParams.order) mergedParams.order = userOptions?.list_order
  if (!mergedParams.order_by) mergedParams.order_by = userOptions?.list_order_by

  return mergedParams
}

export const useMoviesStore = defineStore('movies', () => {
  const { $auth } = useNuxtApp()
  const currentPage = ref(0)
  const defaultParams = ref<MovieSearchParams>({})
  const firstRewatch = ref<Movie | null>(null)
  const lastPage = ref(1)
  const listPath = ref<string | null>(null)
  const movies = ref<Movie[]>([])
  const nextOffset = ref(0)

  const hasMovies = computed(() => movies.value.length > 0)
  const moviesWithRewatch = computed(
    () =>
      (withRewatch = false): Movie[] =>
        withRewatch && firstRewatch.value
          ? [firstRewatch.value, ...movies.value]
          : movies.value
  )

  async function fetchFirstRandomFantasticMovies() {
    movies.value = []

    const res = await searchMovies({
      number: 1,
      seen: true,
      rating: 'fantastic',
      random: true,
    })

    const firstRandomMovie = res.data?.[0]
    if (!firstRandomMovie) return
    defaultParams.value.not_in = [firstRandomMovie.id]
    firstRewatch.value = firstRandomMovie
  }

  async function fetchMovies(data: {
    params: MovieSearchParams
    newFirstRandom?: boolean
    listPath: string
  }) {
    let params: MovieSearchParams = { ...data.params }

    if (data.newFirstRandom) {
      await fetchFirstRandomFantasticMovies()
      params.number = (params.number ?? 1) - 1
    } else {
      defaultParams.value.not_in = []
      firstRewatch.value = null
    }

    params = setDefaultParams(params, defaultParams.value, $auth)

    const res = await searchMovies(params)
    currentPage.value = 1
    nextOffset.value =
      (params.offset ?? 0) + (params.number ?? res.data?.length ?? 0)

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

  async function fetchNextPage(data: { params: MovieSearchParams }) {
    let params: MovieSearchParams = { ...data.params }
    params = setDefaultParams(params, defaultParams.value, $auth)

    if (currentPage.value >= lastPage.value) return

    params.offset = nextOffset.value

    const res = await searchMovies(params)
    if (!res.data) return

    currentPage.value = res.current_page
    lastPage.value = res.last_page
    nextOffset.value += params.number ?? res.data.length
    movies.value = movies.value.concat(res.data)
  }

  async function filterMovies(params: MovieSearchParams) {
    const res = await searchMovies(params)
    if (!res.data) throw new Error('Movie search response is missing data')

    defaultParams.value.not_in = []
    firstRewatch.value = null
    currentPage.value = res.current_page
    lastPage.value = res.last_page
    nextOffset.value = (params.offset ?? 0) + (params.number ?? res.data.length)
    movies.value = res.data
  }

  function resetMoviesList() {
    currentPage.value = 0
    lastPage.value = 1
    nextOffset.value = 0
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
