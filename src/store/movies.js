export const state = () => ({
  currentPage: 0,
  defaultParams: {},
  firstRewatch: null,
  lastPage: 1,
  listPath: null,
  movies: [],
})

export const mutations = {
  setCurrentPage(state, page) {
    state.currentPage = page
  },
  setFirstRewatch(state, movie) {
    state.defaultParams.not_in = [] // reset not_in
    if (movie) state.defaultParams.not_in = [movie.id] // only set this id as not in

    state.firstRewatch = movie
  },
  setLastPage(state, last) {
    state.lastPage = last
  },
  setListPath(state, path) {
    state.listPath = path
  },
  setMovies(state, data) {
    if (data.push) state.movies = state.movies.concat(data.movies)
    else state.movies = data.movies
  },
}

export const actions = {
  async fetchFirstRandomFantasticMovies({ commit, rootState }) {
    const { axios } = rootState.dependencies

    // empty movies list before fetch one fantasticMovie
    // prevent duplicate key
    commit('setMovies', {
      movies: [],
    })

    const { data: res } = await axios.get('/api/movies/search', {
      params: {
        number: 1,
        seen: 1,
        rating: 'fantastic',
        random: '1',
      },
    })

    if (!res.data) return
    commit('setFirstRewatch', res.data[0])
  },
  async fetchMovies({ commit, dispatch, state, rootState }, data) {
    const { axios } = rootState.dependencies
    let params = Object.assign({}, data.params)

    // if newFirstRandom : include firstRewatch in total
    if (data.newFirstRandom) {
      await dispatch('fetchFirstRandomFantasticMovies')
      params.number = params.number - 1
    } else commit('setFirstRewatch', null) // reset

    params = await dispatch('setDefaultParams', {
      params,
      defaultParams: state.defaultParams,
    })

    const { data: res } = await axios.get('/api/movies/search', { params })
    commit('setCurrentPage', 1)

    if (!res.data) {
      commit('setLastPage', 1)
      commit('setMovies', {
        movies: [],
      })
    } else {
      commit('setLastPage', res.last_page)
      commit('setMovies', {
        movies: res.data,
      })
    }

    commit('setListPath', data.listPath)

    return res.data
  },
  async fetchNextPage({ commit, dispatch, state, rootState }, data) {
    const { axios } = rootState.dependencies
    let params = Object.assign({}, data.params)
    params = await dispatch('setDefaultParams', {
      params,
      defaultParams: state.defaultParams,
    })

    if (state.currentPage >= state.lastPage) return

    params.page = state.currentPage + 1

    const { data: res } = await axios.get('/api/movies/search', { params })
    if (!res.data) return

    commit('setCurrentPage', res.current_page)
    commit('setLastPage', res.last_page)
    commit('setMovies', {
      movies: res.data,
      push: true,
    })
  },
  async filterMovies({ commit, rootState }, params) {
    const { axios } = rootState.dependencies
    const { data: res } = await axios.get('/api/movies/search', { params })

    commit('setFirstRewatch', null) // no firstRewatch on filter
    commit('setCurrentPage', res.current_page)
    commit('setLastPage', res.last_page)
    commit('setMovies', res.data)
  },
  resetMoviesList({ commit }) {
    commit('setCurrentPage', 0)
    commit('setLastPage', 1)
    commit('setListPath', null)
    commit('setMovies', {
      movies: [],
    })
  },
  setDefaultParams({ rootState }, data) {
    data.params = Object.assign({}, data.defaultParams, data.params)

    const userOptions = rootState.dependencies.auth.$state.user?.user_options
    if (!data.params.order)
      data.params.order = userOptions ? userOptions.list_order : null
    if (!data.params.order_by)
      data.params.order_by = userOptions ? userOptions.list_order_by : null

    return data.params
  },
}

export const getters = {
  hasMovies(state) {
    return state.movies.length > 0
  },
  getListPath(state) {
    return state.listPath
  },
  getFirstRewatch(state) {
    return state.firstRewatch
  },
  getMovies:
    (state) =>
    (withRewatch = false) => {
      return withRewatch && state.firstRewatch
        ? [state.firstRewatch, ...state.movies]
        : state.movies
    },
}
