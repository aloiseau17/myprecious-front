import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { searchMovies } from '~/api/movies'
import { useMoviesStore } from './movies'
import { createMovie as movie } from '~/test-utils/movie'
import { createNuxtAppStub } from '~/test-utils/nuxt'
import type { Auth } from '~/types/auth'

vi.mock('~/api/movies')

const search = vi.mocked(searchMovies)

const auth: Auth = {
  $state: {
    user: {
      email: 'user@example.com',
      user_options: {
        list_order: 'asc',
        list_order_by: 'title',
      },
    },
  },
}

describe('movies store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    createNuxtAppStub({ auth })
  })

  afterEach(() => {
    vi.resetAllMocks()
    vi.unstubAllGlobals()
  })

  it('fetches a movie list using the user order and stores the result', async () => {
    const movies = [movie(1, 'Arrival')]
    search.mockResolvedValueOnce({
      data: movies,
      current_page: 1,
      last_page: 3,
    })
    const store = useMoviesStore()

    const result = await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    expect(search).toHaveBeenCalledWith({
      number: 10,
      seen: true,
      order: 'asc',
      order_by: 'title',
      not_in: [],
    })
    expect(result).toEqual(movies)
    expect(store.movies).toEqual(movies)
    expect(store.hasMovies).toBe(true)
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(3)
    expect(store.listPath).toBe('/movies')
  })

  it('clears movies and resets the last page when the fetch response has no data', async () => {
    search.mockResolvedValueOnce({ current_page: 1, last_page: 4 })
    const store = useMoviesStore()
    store.movies = [movie(1, 'Arrival')]
    store.lastPage = 4

    await store.fetchMovies({
      params: { number: 10, seen: true },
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
    const nextMovie = movie(4, 'Moonlight')
    search
      .mockResolvedValueOnce({
        data: [rewatch],
        current_page: 1,
        last_page: 1,
      })
      .mockResolvedValueOnce({
        data: [listedMovie],
        current_page: 1,
        last_page: 2,
      })
      .mockResolvedValueOnce({
        data: [nextMovie],
        current_page: 2,
        last_page: 2,
      })
    const store = useMoviesStore()

    await store.fetchMovies({
      params: { number: 10, seen: true, rating: 'fantastic' },
      newFirstRandom: true,
      listPath: '/movies',
    })

    expect(search).toHaveBeenNthCalledWith(1, {
      number: 1,
      seen: true,
      rating: 'fantastic',
      random: true,
    })
    expect(search).toHaveBeenNthCalledWith(2, {
      number: 9,
      seen: true,
      rating: 'fantastic',
      not_in: [rewatch.id],
      order: 'asc',
      order_by: 'title',
    })
    expect(store.firstRewatch).toEqual(rewatch)
    expect(store.movies).toEqual([listedMovie])
    expect(store.moviesWithRewatch(true)).toEqual([rewatch, listedMovie])
    expect(store.moviesWithRewatch()).toEqual([listedMovie])

    await store.fetchNextPage({
      params: { number: 10, seen: true, rating: 'fantastic' },
    })

    expect(search).toHaveBeenNthCalledWith(
      3,
      expect.objectContaining({ offset: 9 })
    )
    expect(store.movies).toEqual([listedMovie, nextMovie])
  })

  it.todo('defaults to 10 movies when no number is provided')

  it('appends the next page and stops requesting after the last page', async () => {
    const firstMovie = movie(1, 'Arrival')
    const nextMovie = movie(2, 'The Matrix')
    search
      .mockResolvedValueOnce({
        data: [firstMovie],
        current_page: 1,
        last_page: 2,
      })
      .mockResolvedValueOnce({
        data: [nextMovie],
        current_page: 2,
        last_page: 2,
      })
    const store = useMoviesStore()
    await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    await store.fetchNextPage({ params: { number: 10, seen: true } })
    await store.fetchNextPage({ params: { number: 10, seen: true } })

    expect(search).toHaveBeenNthCalledWith(2, {
      number: 10,
      seen: true,
      not_in: [],
      order: 'asc',
      order_by: 'title',
      offset: 10,
    })
    expect(search).toHaveBeenCalledTimes(2)
    expect(store.movies).toEqual([firstMovie, nextMovie])
    expect(store.currentPage).toBe(2)
  })

  it('does not request the same next page while a request is pending', async () => {
    const firstMovie = movie(1, 'Arrival')
    const nextMovie = movie(2, 'The Matrix')
    const nextPage =
      Promise.withResolvers<Awaited<ReturnType<typeof searchMovies>>>()
    search
      .mockResolvedValueOnce({
        data: [firstMovie],
        current_page: 1,
        last_page: 2,
      })
      .mockReturnValueOnce(nextPage.promise)
    const store = useMoviesStore()
    await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    const firstRequest = store.fetchNextPage({
      params: { number: 10, seen: true },
    })
    const duplicateRequest = store.fetchNextPage({
      params: { number: 10, seen: true },
    })

    expect(search).toHaveBeenCalledTimes(2)
    expect(store.isLoading).toBe(true)

    nextPage.resolve({
      data: [nextMovie],
      current_page: 2,
      last_page: 2,
    })
    await Promise.all([firstRequest, duplicateRequest])

    expect(store.movies).toEqual([firstMovie, nextMovie])
    expect(store.isLoading).toBe(false)
  })

  it('ignores a stale list response after a newer list request starts', async () => {
    const previousMovie = movie(1, 'Arrival')
    const currentMovie = movie(2, 'The Matrix')
    const previousRequest =
      Promise.withResolvers<Awaited<ReturnType<typeof searchMovies>>>()
    search.mockReturnValueOnce(previousRequest.promise).mockResolvedValueOnce({
      data: [currentMovie],
      current_page: 1,
      last_page: 1,
    })
    const store = useMoviesStore()

    const staleFetch = store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })
    await store.fetchMovies({
      params: { number: 10, seen: false },
      listPath: '/movies/to-see',
    })

    previousRequest.resolve({
      data: [previousMovie],
      current_page: 1,
      last_page: 1,
    })
    await staleFetch

    expect(store.listPath).toBe('/movies/to-see')
    expect(store.movies).toEqual([currentMovie])
  })

  it('exposes and retries a failed initial list request', async () => {
    const listedMovie = movie(1, 'Arrival')
    search
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        data: [listedMovie],
        current_page: 1,
        last_page: 1,
      })
    const store = useMoviesStore()

    await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    expect(store.searchError).toBe(true)
    expect(store.isLoading).toBe(false)

    await store.retrySearch()

    expect(store.searchError).toBe(false)
    expect(store.movies).toEqual([listedMovie])
    expect(store.listPath).toBe('/movies')
  })

  it('exposes and retries a failed next-page request', async () => {
    const firstMovie = movie(1, 'Arrival')
    const nextMovie = movie(2, 'The Matrix')
    search
      .mockResolvedValueOnce({
        data: [firstMovie],
        current_page: 1,
        last_page: 2,
      })
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        data: [nextMovie],
        current_page: 2,
        last_page: 2,
      })
    const store = useMoviesStore()
    await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    await store.fetchNextPage({ params: { number: 10, seen: true } })

    expect(store.searchError).toBe(true)
    expect(store.isLoading).toBe(false)

    await store.retrySearch()

    expect(store.searchError).toBe(false)
    expect(store.movies).toEqual([firstMovie, nextMovie])
    expect(search).toHaveBeenCalledTimes(3)
  })

  it('keeps the current list when the next-page response has no data', async () => {
    const listedMovie = movie(1, 'Arrival')
    search.mockResolvedValueOnce({
      data: [listedMovie],
      current_page: 1,
      last_page: 2,
    })
    search.mockResolvedValueOnce({ current_page: 2, last_page: 2 })
    const store = useMoviesStore()
    await store.fetchMovies({
      params: { number: 10, seen: true },
      listPath: '/movies',
    })

    await store.fetchNextPage({ params: { number: 10, seen: true } })

    expect(store.movies).toEqual([listedMovie])
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(2)
    expect(search).toHaveBeenCalledTimes(2)
  })

  it('resets the current list state before another list is loaded', () => {
    const store = useMoviesStore()
    store.currentPage = 3
    store.lastPage = 4
    store.listPath = '/movies'
    store.movies = [movie(1, 'Arrival')]

    store.resetMoviesList()

    expect(store.currentPage).toBe(0)
    expect(store.lastPage).toBe(1)
    expect(store.listPath).toBeNull()
    expect(store.movies).toEqual([])
    expect(store.hasMovies).toBe(false)
  })

  it('clears rewatch state when filters are applied', async () => {
    const rewatch = movie(1, 'The Matrix')
    search.mockResolvedValueOnce({
      data: [movie(2, 'Moonlight')],
      current_page: 1,
      last_page: 1,
    })
    const store = useMoviesStore()
    store.firstRewatch = rewatch
    store.defaultParams.not_in = [rewatch.id]

    await store.filterMovies({ number: 10, seen: true, rating: 'bad' })

    expect(search).toHaveBeenCalledWith({
      number: 10,
      seen: true,
      rating: 'bad',
    })
    expect(store.firstRewatch).toBeNull()
    expect(store.defaultParams.not_in).toEqual([])
  })

  it('replaces the movie list and resets pagination when filters are applied', async () => {
    const originalMovie = movie(1, 'Arrival')
    const filteredMovie = movie(2, 'Moonlight')
    search.mockResolvedValueOnce({
      data: [filteredMovie],
      current_page: 1,
      last_page: 3,
    })
    const store = useMoviesStore()
    store.movies = [originalMovie]
    store.currentPage = 2
    store.lastPage = 5

    await store.filterMovies({ number: 10, seen: true, rating: 'bad' })

    expect(store.movies).toEqual([filteredMovie])
    expect(store.currentPage).toBe(1)
    expect(store.lastPage).toBe(3)
  })

  it('reports a missing movie list in the filter response', async () => {
    search.mockResolvedValueOnce({ current_page: 1, last_page: 1 })
    const store = useMoviesStore()

    await store.filterMovies({ seen: true })

    expect(store.searchError).toBe(true)
    expect(store.isLoading).toBe(false)
  })
})
