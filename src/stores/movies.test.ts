import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useMoviesStore } from './movies'
import { createMovie as movie } from '~/test-utils/movie'
import { createNuxtAppStub } from '~/test-utils/nuxt'

const axios = {
  get: vi.fn(),
}

const auth = {
  $state: {
    user: {
      email: 'user@example.com',
      user_options: {
        list_order: 'title',
        list_order_by: 'asc',
      },
    },
  },
}

describe('movies store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    createNuxtAppStub({ axios, auth })
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('fetches a movie list using the user order and stores the result', async () => {
    const movies = [movie(1, 'Arrival')]
    axios.get.mockResolvedValueOnce({
      data: { data: movies, current_page: 1, last_page: 3 },
    })
    const store = useMoviesStore()

    const result = await store.fetchMovies({
      params: { number: 10, seen: 1 },
      listPath: '/movies',
    })

    expect(axios.get).toHaveBeenCalledWith('/api/movies/search', {
      params: {
        number: 10,
        seen: 1,
        order: 'title',
        order_by: 'asc',
        not_in: [],
      },
    })
    expect(result).toEqual(movies)
    expect(store.movies).toEqual(movies)
    expect(store.hasMovies).toBe(true)
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(3)
    expect(store.listPath).toBe('/movies')
  })

  it('clears movies and resets the last page when the fetch response has no data', async () => {
    axios.get.mockResolvedValueOnce({
      data: { current_page: 1, last_page: 4 },
    })
    const store = useMoviesStore()
    store.movies = [movie(1, 'Arrival')]
    store.lastPage = 4

    await store.fetchMovies({
      params: { number: 10, seen: 1 },
      listPath: '/movies',
    })

    expect(store.movies).toEqual([])
    expect(store.hasMovies).toBe(false)
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(1)
  })

  it('fetches and prepends a random rewatch movie while excluding it from the list request', async () => {
    const rewatch = movie(2, 'The Matrix')
    const listedMovie = movie(3, 'Arrival')
    axios.get
      .mockResolvedValueOnce({ data: { data: [rewatch] } })
      .mockResolvedValueOnce({
        data: { data: [listedMovie], current_page: 1, last_page: 2 },
      })
    const store = useMoviesStore()

    await store.fetchMovies({
      params: { number: 10, seen: 1, rating: 'fantastic' },
      newFirstRandom: true,
      listPath: '/movies',
    })

    expect(axios.get).toHaveBeenNthCalledWith(1, '/api/movies/search', {
      params: {
        number: 1,
        seen: 1,
        rating: 'fantastic',
        random: '1',
      },
    })
    expect(axios.get).toHaveBeenNthCalledWith(2, '/api/movies/search', {
      params: {
        number: 9,
        seen: 1,
        rating: 'fantastic',
        not_in: [rewatch.id],
        order: 'title',
        order_by: 'asc',
      },
    })
    expect(store.firstRewatch).toEqual(rewatch)
    expect(store.movies).toEqual([listedMovie])
    expect(store.moviesWithRewatch(true)).toEqual([rewatch, listedMovie])
    expect(store.moviesWithRewatch()).toEqual([listedMovie])
  })

  it.todo(
    'does not reduce the requested count when no random rewatch is available'
  )

  it('sends zero movies when a rewatch is requested without a list count', async () => {
    const rewatch = movie(2, 'The Matrix')
    axios.get
      .mockResolvedValueOnce({ data: { data: [rewatch] } })
      .mockResolvedValueOnce({
        data: { data: [], current_page: 1, last_page: 1 },
      })
    const store = useMoviesStore()

    await store.fetchMovies({
      params: { seen: 1 },
      newFirstRandom: true,
      listPath: '/movies',
    })

    expect(axios.get).toHaveBeenNthCalledWith(2, '/api/movies/search', {
      params: {
        seen: 1,
        number: 0,
        not_in: [rewatch.id],
        order: 'title',
        order_by: 'asc',
      },
    })
  })

  it('appends the next page and stops requesting after the last page', async () => {
    const firstMovie = movie(1, 'Arrival')
    const nextMovie = movie(2, 'The Matrix')
    axios.get
      .mockResolvedValueOnce({
        data: { data: [firstMovie], current_page: 1, last_page: 2 },
      })
      .mockResolvedValueOnce({
        data: { data: [nextMovie], current_page: 2, last_page: 2 },
      })
    const store = useMoviesStore()
    await store.fetchMovies({
      params: { number: 10, seen: 1 },
      listPath: '/movies',
    })

    await store.fetchNextPage({ params: { number: 10, seen: 1 } })
    await store.fetchNextPage({ params: { number: 10, seen: 1 } })

    expect(axios.get).toHaveBeenNthCalledWith(2, '/api/movies/search', {
      params: {
        number: 10,
        seen: 1,
        not_in: [],
        order: 'title',
        order_by: 'asc',
        page: 2,
      },
    })
    expect(axios.get).toHaveBeenCalledTimes(2)
    expect(store.movies).toEqual([firstMovie, nextMovie])
    expect(store.currentPage).toBe(2)
  })

  it('clears rewatch state when filters are applied', async () => {
    const rewatch = movie(1, 'The Matrix')
    axios.get.mockResolvedValueOnce({
      data: { data: [movie(2, 'Moonlight')], current_page: 1, last_page: 1 },
    })
    const store = useMoviesStore()
    store.firstRewatch = rewatch
    store.defaultParams.not_in = [rewatch.id]

    await store.filterMovies({ number: 10, seen: 1, rating: 'bad' })

    expect(axios.get).toHaveBeenCalledWith('/api/movies/search', {
      params: { number: 10, seen: 1, rating: 'bad' },
    })
    expect(store.firstRewatch).toBeNull()
    expect(store.defaultParams.not_in).toEqual([])
  })

  it('replaces the movie list and resets pagination when filters are applied', async () => {
    const originalMovie = movie(1, 'Arrival')
    const filteredMovie = movie(2, 'Moonlight')
    axios.get.mockResolvedValueOnce({
      data: { data: [filteredMovie], current_page: 1, last_page: 3 },
    })
    const store = useMoviesStore()
    store.movies = [originalMovie]
    store.currentPage = 2
    store.lastPage = 5

    await store.filterMovies({ number: 10, seen: 1, rating: 'bad' })

    expect(store.movies).toEqual([filteredMovie])
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(3)
  })

  it('reports a missing movie list in the filter response', async () => {
    axios.get.mockResolvedValueOnce({
      data: { current_page: 1, last_page: 1 },
    })
    const store = useMoviesStore()

    await expect(store.filterMovies({ seen: 1 })).rejects.toThrow(
      'Movie search response is missing data'
    )
  })
})
