import { findTmdbMovies, getTmdbMovie } from '~/api/tmdb'
import type { Ref } from 'vue'
import type { AutocompleteFetchSuggestionsCallback } from 'element-plus'

interface MovieFormFieldsOptions {
  title: Ref<string>
  director: Ref<string | null>
  actor: Ref<string | null>
  duration: Ref<number | string | null>
  poster_link: Ref<string | null>
  types: Ref<string | null>
}

export function useGetMoviesData({
  title,
  director,
  actor,
  duration,
  poster_link,
  types,
}: MovieFormFieldsOptions) {
  const config = useRuntimeConfig()

  async function autocompleteTitle(
    queryString: string,
    callback: AutocompleteFetchSuggestionsCallback
  ) {
    if (!queryString) callback([])

    if (!title.value) return

    const data = await findTmdbMovies(queryString)
    callback(data.results.splice(0, 5))
  }

  async function getMovie(item: Record<string, unknown>) {
    if (typeof item.id !== 'number')
      throw new Error('TMDB movie selection has no numeric identifier')

    const data = await getTmdbMovie(item.id, 'credits')
    const movieDirector = data.credits.crew.find(
      (crewMember) => crewMember.job === 'Director'
    )

    title.value = data.title
    director.value = movieDirector ? movieDirector.name : ''
    actor.value = data.credits.cast[0] ? data.credits.cast[0].name : ''
    duration.value = data.runtime ? data.runtime : ''
    poster_link.value = config.public.tmdbImagePath + data.poster_path

    const typeList = data.genres.map((genre) => genre.name)
    if (typeList.length !== 0) types.value = typeList.join(';')
  }

  return { autocompleteTitle, getMovie }
}
