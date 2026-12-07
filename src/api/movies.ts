import type { Movie, MovieSearchParams } from '~/types/movie'

export interface MovieSearchResponse {
  data?: Movie[]
  current_page: number
  last_page: number
}

export async function searchMovies(
  params: MovieSearchParams
): Promise<MovieSearchResponse> {
  const { $api } = useNuxtApp()
  const { not_in, ...query } = params
  if (not_in?.length) query['not_in[]'] = not_in.map(String)
  return $api<MovieSearchResponse>('/api/movies/search', { query })
}

export async function getMovie(id: string | number): Promise<Movie> {
  const { $api } = useNuxtApp()
  return $api<Movie>(`/api/movies/${id}`)
}

export async function createMovie(formData: FormData): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/movies', { method: 'POST', body: formData })
}

export async function updateMovie(
  id: number,
  formData: FormData
): Promise<void> {
  const { $api } = useNuxtApp()
  await $api(`/api/movies/${id}`, { method: 'PATCH', body: formData })
}
