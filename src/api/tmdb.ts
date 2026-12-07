import { $fetch } from 'ofetch'
import type { TmdbMovieDetails, TmdbMovieSummary } from '~/types/tmdb'

interface TmdbSearchResponse {
  results: TmdbMovieSummary[]
}

let instance: ReturnType<typeof $fetch.create> | null = null

function tmdbFetch() {
  instance ??= $fetch.create({
    baseURL: useRuntimeConfig().public.tmdbUrl,
    retry: 0,
  })
  return instance
}

export async function findTmdbMovies(
  queryString: string
): Promise<TmdbSearchResponse> {
  const config = useRuntimeConfig()
  return tmdbFetch()<TmdbSearchResponse>('/search/movie', {
    query: {
      api_key: config.public.tmdbKey,
      language: config.public.appLang,
      query: queryString,
    },
  })
}

export async function getTmdbMovie(
  id: number,
  extendResponse: string | null = null
): Promise<TmdbMovieDetails> {
  const config = useRuntimeConfig()
  return tmdbFetch()<TmdbMovieDetails>(`/movie/${id}`, {
    query: {
      api_key: config.public.tmdbKey,
      language: config.public.appLang,
      append_to_response: extendResponse,
    },
  })
}
