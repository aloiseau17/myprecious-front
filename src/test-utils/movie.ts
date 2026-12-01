import type { Movie } from '~/types/movie'

export function createMovie(id: number, title: string): Movie {
  return {
    id,
    title,
    image: null,
    rating: null,
    seen: true,
    possession_state: null,
    director: null,
    types: [],
    actor: null,
    duration: null,
  }
}
