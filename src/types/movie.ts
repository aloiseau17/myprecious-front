import type { UserListOrder, UserListOrderBy } from '~/types/user'

export type MovieRating = 'fantastic' | 'bad'

export type MoviePossessionState = 'own' | 'to_own'

export interface MovieDirector {
  id: number
  name: string
}

export interface MovieGenre {
  id: number
  name: string
}

export interface Movie {
  id: number
  title: string
  image: string | null
  rating: MovieRating | null
  seen: boolean
  possession_state: MoviePossessionState | null
  director: MovieDirector | null
  types: MovieGenre[]
  actor: string | null
  duration: number | null
}

export interface MovieSearchParams {
  [key: string]: unknown
  number?: number | null
  offset?: number | null
  seen?: boolean | null
  rating?: MovieRating | null
  possession_state?: MoviePossessionState | null
  order?: UserListOrder | null
  order_by?: UserListOrderBy | null
  types?: string | null
  director?: string | null
  first_letter?: string | null
  random?: boolean | null
  not_in?: number[] | null
}
