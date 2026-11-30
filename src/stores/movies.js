import { defineStore } from 'pinia'

function setDefaultParams(params, defaultParams, auth) {
  const mergedParams = Object.assign({}, defaultParams, params)
  const userOptions = auth.$state.user?.user_options

  if (!mergedParams.order)
    mergedParams.order = userOptions ? userOptions.list_order : null
  if (!mergedParams.order_by)
    mergedParams.order_by = userOptions ? userOptions.list_order_by : null

  return mergedParams
}

export const useMoviesStore = defineStore('movies', {
  state: () => ({
    currentPage: 0,
    defaultParams: {},
    firstRewatch: null,
    lastPage: 1,
    listPath: null,
    movies: [],
  }),

  getters: {
    hasMovies: (state) => state.movies.length > 0,
    moviesWithRewatch:
      (state) =>
      (withRewatch = false) =>
        withRewatch && state.firstRewatch
          ? [state.firstRewatch, ...state.movies]
          : state.movies,
  },

  actions: {
    async fetchFirstRandomFantasticMovies() {
      const { $axios } = useNuxtApp()

      this.movies = []

      const { data: res } = await $axios.get('/api/movies/search', {
        params: {
          number: 1,
          seen: 1,
          rating: 'fantastic',
          random: '1',
        },
      })

      if (!res.data?.length) return
      this.defaultParams.not_in = [res.data[0].id]
      this.firstRewatch = res.data[0]
    },
    async fetchMovies(data) {
      const { $axios, $auth } = useNuxtApp()
      let params = Object.assign({}, data.params)

      if (data.newFirstRandom) {
        await this.fetchFirstRandomFantasticMovies()
        params.number = params.number - 1
      } else {
        this.defaultParams.not_in = []
        this.firstRewatch = null
      }

      params = setDefaultParams(params, this.defaultParams, $auth)

      const { data: res } = await $axios.get('/api/movies/search', { params })
      this.currentPage = 1

      if (!res.data) {
        this.lastPage = 1
        this.movies = []
      } else {
        this.lastPage = res.last_page
        this.movies = res.data
      }

      this.listPath = data.listPath

      return res.data
    },
    async fetchNextPage(data) {
      const { $axios, $auth } = useNuxtApp()
      let params = Object.assign({}, data.params)
      params = setDefaultParams(params, this.defaultParams, $auth)

      if (this.currentPage >= this.lastPage) return

      params.page = this.currentPage + 1

      const { data: res } = await $axios.get('/api/movies/search', { params })
      if (!res.data) return

      this.currentPage = res.current_page
      this.lastPage = res.last_page
      this.movies = this.movies.concat(res.data)
    },
    async filterMovies(params) {
      const { $axios } = useNuxtApp()
      const { data: res } = await $axios.get('/api/movies/search', { params })

      this.defaultParams.not_in = []
      this.firstRewatch = null
      this.currentPage = res.current_page
      this.lastPage = res.last_page
      this.movies = res.data
    },
    resetMoviesList() {
      this.currentPage = 0
      this.lastPage = 1
      this.listPath = null
      this.movies = []
    },
  },
})
