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

export async function getMovie(id: string | number): Promise<Movie> {
  const { $axios } = useNuxtApp()
  return $axios.$get<Movie>(`/api/movies/${id}`)
}

export async function createMovie(formData: FormData): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.$post('/api/movies', formData)
}

export async function updateMovie(
  id: string | number,
  formData: FormData
): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.$post(`/api/movies/${id}`, formData)
}
