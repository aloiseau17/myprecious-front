import type { AxiosInstance } from 'axios'

export interface TmdbMovieSummary {
  id: number
  title: string
  poster_path: string | null
}

export interface TmdbMovieDetails extends TmdbMovieSummary {
  runtime: number | null
  genres: Array<{ id: number; name: string }>
  credits: {
    crew: Array<{ job: string; name: string }>
    cast: Array<{ name: string }>
  }
}

interface TmdbRepositoryOptions {
  apiKey: string | undefined
  language: string | undefined
}

interface TmdbSearchResponse {
  results: TmdbMovieSummary[]
}

export default function createRepository(
  axios: AxiosInstance,
  { apiKey, language }: TmdbRepositoryOptions
) {
  return {
    async show(
      id: number,
      extendResponse: string | null = null
    ): Promise<TmdbMovieDetails> {
      const { data } = await axios.get<TmdbMovieDetails>(`/movie/${id}`, {
        params: {
          api_key: apiKey,
          language,
          append_to_response: extendResponse,
        },
      })
      return data
    },

    async find(queryString: string): Promise<TmdbSearchResponse> {
      const { data } = await axios.get<TmdbSearchResponse>('/search/movie', {
        params: {
          api_key: apiKey,
          language,
          query: queryString,
        },
      })
      return data
    },
  }
}
