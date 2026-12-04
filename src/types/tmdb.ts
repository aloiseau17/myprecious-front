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
