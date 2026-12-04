import type { Movie, MovieSearchParams } from '~/types/movie'

export interface MovieSearchResponse {
  data?: Movie[]
  current_page: number
  last_page: number
}

export async function searchMovies(
  params: MovieSearchParams
): Promise<MovieSearchResponse> {
  const { $axios } = useNuxtApp()
  const { data } = await $axios.get<MovieSearchResponse>('/api/movies/search', {
    params,
  })
  return data
}
