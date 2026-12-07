import { ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { findTmdbMovies, getTmdbMovie } from '~/api/tmdb'
import { useGetMoviesData } from './useGetMoviesData'
import type { TmdbMovieDetails, TmdbMovieSummary } from '~/types/tmdb'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/tmdb')

const findMovies = vi.mocked(findTmdbMovies)
const fetchMovie = vi.mocked(getTmdbMovie)

describe('useGetMoviesData', () => {
  beforeEach(() => {
    findMovies.mockReset()
    fetchMovie.mockReset()
    createNuxtAppStub({
      runtimeConfig: { public: { tmdbImagePath: 'https://image.test/' } },
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('passes at most five matching title suggestions to the callback', async () => {
    const results: TmdbMovieSummary[] = Array.from(
      { length: 6 },
      (_, index) => ({
        id: index + 1,
        title: `Movie ${index + 1}`,
        poster_path: null,
      })
    )
    const expectedSuggestions = results.slice(0, 5)
    findMovies.mockResolvedValueOnce({ results })
    const { autocompleteTitle } = useGetMoviesData({
      title: ref('Movie'),
      director: ref(null),
      actor: ref(null),
      duration: ref(null),
      poster_link: ref(null),
      types: ref(null),
    })
    const callback = vi.fn()

    await autocompleteTitle('Movie', callback)

    expect(findMovies).toHaveBeenCalledWith('Movie')
    expect(callback).toHaveBeenCalledWith(expectedSuggestions)
  })

  it('maps selected TMDB details into the movie form fields', async () => {
    const movie: TmdbMovieDetails = {
      id: 8,
      title: 'Arrival',
      poster_path: '/arrival.jpg',
      runtime: 116,
      genres: [
        { id: 1, name: 'Drama' },
        { id: 2, name: 'Science Fiction' },
      ],
      credits: {
        crew: [
          { job: 'Writer', name: 'Eric Heisserer' },
          { job: 'Director', name: 'Denis Villeneuve' },
        ],
        cast: [{ name: 'Amy Adams' }],
      },
    }
    fetchMovie.mockResolvedValueOnce(movie)
    const fields = {
      title: ref(''),
      director: ref<string | null>(null),
      actor: ref<string | null>(null),
      duration: ref<number | string | null>(null),
      poster_link: ref<string | null>(null),
      types: ref<string | null>(null),
    }
    const { getMovie } = useGetMoviesData(fields)

    await getMovie({ id: movie.id })

    expect(fetchMovie).toHaveBeenCalledWith(8, 'credits')
    expect(fields.title.value).toBe('Arrival')
    expect(fields.director.value).toBe('Denis Villeneuve')
    expect(fields.actor.value).toBe('Amy Adams')
    expect(fields.duration.value).toBe(116)
    expect(fields.poster_link.value).toBe('https://image.test//arrival.jpg')
    expect(fields.types.value).toBe('Drama;Science Fiction')
  })

  it('rejects a selected movie without a numeric ID without requesting details', async () => {
    const { getMovie } = useGetMoviesData({
      title: ref(''),
      director: ref(null),
      actor: ref(null),
      duration: ref(null),
      poster_link: ref(null),
      types: ref(null),
    })

    await expect(getMovie({ id: '8' })).rejects.toThrow(
      'TMDB movie selection has no numeric identifier'
    )
    expect(fetchMovie).not.toHaveBeenCalled()
  })
})
