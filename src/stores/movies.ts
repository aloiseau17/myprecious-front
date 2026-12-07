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
  const isLoading = ref(false)
  const isLoadingNextPage = ref(false)
  const lastPage = ref(1)
  const listPath = ref<string | null>(null)
  const movies = ref<Movie[]>([])
  const nextOffset = ref(0)
  const searchError = ref(false)

  const hasMovies = computed(() => movies.value.length > 0)
  const hasNextPage = computed(() => currentPage.value < lastPage.value)
  const moviesWithRewatch = computed(
    () =>
      (withRewatch = false): Movie[] =>
        withRewatch && firstRewatch.value
          ? [firstRewatch.value, ...movies.value]
          : movies.value
  )
  let activeRequestId = 0
  let retryRequest: (() => Promise<unknown>) | null = null

  async function fetchFirstRandomFantasticMovie() {
    const res = await searchMovies({
      number: 1,
      seen: true,
      rating: 'fantastic',
      random: true,
    })

    return res.data?.[0] ?? null
  }

  async function runSearch(
    isNextPage: boolean,
    request: () => Promise<() => void>,
    retry: () => Promise<unknown>
  ): Promise<void> {
    if (isNextPage && isLoading.value) return

    const requestId = ++activeRequestId
    const isCurrentRequest = () => requestId === activeRequestId
    isLoading.value = true
    isLoadingNextPage.value = isNextPage
    searchError.value = false
    retryRequest = null

    try {
      const applyResult = await request()
      if (!isCurrentRequest()) return
      applyResult()
    } catch {
      if (isCurrentRequest()) {
        searchError.value = true
        retryRequest = retry
      }
    } finally {
      if (isCurrentRequest()) {
        isLoading.value = false
        isLoadingNextPage.value = false
      }
    }
  }

  async function fetchMovies(data: {
    params: MovieSearchParams
    newFirstRandom?: boolean
    listPath: string
  }): Promise<Movie[] | undefined> {
    let fetchedMovies: Movie[] | undefined

    await runSearch(
      false,
      async () => {
        let params: MovieSearchParams = { ...data.params }
        const listDefaultParams = { ...defaultParams.value }
        let nextFirstRewatch: Movie | null = null

        if (data.newFirstRandom) {
          nextFirstRewatch = await fetchFirstRandomFantasticMovie()

          listDefaultParams.not_in = nextFirstRewatch
            ? [nextFirstRewatch.id]
            : []
          params.number = (params.number ?? 1) - 1
        } else {
          listDefaultParams.not_in = []
        }

        params = setDefaultParams(params, listDefaultParams, $auth)

        const response = await searchMovies(params)
        return () => {
          defaultParams.value = listDefaultParams
          firstRewatch.value = nextFirstRewatch
          currentPage.value = 1
          nextOffset.value =
            (params.offset ?? 0) + (params.number ?? response.data?.length ?? 0)

          if (!response.data) {
            lastPage.value = 1
            movies.value = []
          } else {
            lastPage.value = response.last_page
            movies.value = response.data
          }

          listPath.value = data.listPath
          fetchedMovies = response.data
        }
      },
      () => fetchMovies(data)
    )

    return fetchedMovies
  }

  async function fetchNextPage(data: {
    params: MovieSearchParams
  }): Promise<void> {
    if (!hasNextPage.value || isLoading.value) return

    let params: MovieSearchParams = { ...data.params }
    params = setDefaultParams(params, defaultParams.value, $auth)
    params.offset = nextOffset.value

    await runSearch(
      true,
      async () => {
        const res = await searchMovies(params)
        if (!res.data) throw new Error('Movie search response is missing data')

        const page = { ...res, data: res.data }
        return () => {
          currentPage.value = page.current_page
          lastPage.value = page.last_page
          nextOffset.value += params.number ?? page.data.length
          movies.value = movies.value.concat(page.data)
        }
      },
      () => fetchNextPage({ params: data.params })
    )
  }

  async function filterMovies(params: MovieSearchParams): Promise<void> {
    await runSearch(
      false,
      async () => {
        const res = await searchMovies(params)
        if (!res.data) throw new Error('Movie search response is missing data')

        const filteredResults = { ...res, data: res.data }
        return () => {
          defaultParams.value.not_in = []
          firstRewatch.value = null
          currentPage.value = filteredResults.current_page
          lastPage.value = filteredResults.last_page
          nextOffset.value =
            (params.offset ?? 0) +
            (params.number ?? filteredResults.data.length)
          movies.value = filteredResults.data
        }
      },
      () => filterMovies(params)
    )
  }

  async function retrySearch() {
    if (isLoading.value || !retryRequest) return
    await retryRequest()
  }

  function resetMoviesList() {
    activeRequestId += 1
    isLoading.value = false
    isLoadingNextPage.value = false
    searchError.value = false
    retryRequest = null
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
    hasNextPage,
    lastPage,
    listPath,
    isLoading,
    isLoadingNextPage,
    movies,
    hasMovies,
    moviesWithRewatch,
    fetchMovies,
    fetchNextPage,
    filterMovies,
    retrySearch,
    searchError,
    resetMoviesList,
  }
})
