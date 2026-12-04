import axios from 'axios'
import type { AxiosInstance } from 'axios'
import type { TmdbMovieDetails, TmdbMovieSummary } from '~/types/tmdb'

interface TmdbSearchResponse {
  results: TmdbMovieSummary[]
}

let instance: AxiosInstance | null = null

function tmdbAxios(): AxiosInstance {
  instance ??= axios.create({ baseURL: useRuntimeConfig().public.tmdbUrl })
  return instance
}

export async function findTmdbMovies(
  queryString: string
): Promise<TmdbSearchResponse> {
  const config = useRuntimeConfig()
  const { data } = await tmdbAxios().get<TmdbSearchResponse>('/search/movie', {
    params: {
      api_key: config.public.tmdbKey,
      language: config.public.appLang,
      query: queryString,
    },
  })
  return data
}

export async function getTmdbMovie(
  id: number,
  extendResponse: string | null = null
): Promise<TmdbMovieDetails> {
  const config = useRuntimeConfig()
  const { data } = await tmdbAxios().get<TmdbMovieDetails>(`/movie/${id}`, {
    params: {
      api_key: config.public.tmdbKey,
      language: config.public.appLang,
      append_to_response: extendResponse,
    },
  })
  return data
}
