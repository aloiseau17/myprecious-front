export function useGetMoviesData({
  title,
  director,
  actor,
  duration,
  poster_link,
  types,
}) {
  const { $tmdb } = useNuxtApp()
  const config = useRuntimeConfig()

  async function autocompleteTitle(queryString, callback) {
    if (!queryString) callback([])

    if (!title.value) return

    const data = await $tmdb.find(queryString)
    callback(data.results.splice(0, 5))
  }

  async function getMovie(item) {
    const data = await $tmdb.show(item.id, 'credits')
    const movieDirector = data.credits.crew.find(
      (crewMember) => crewMember.job === 'Director'
    )

    title.value = data.title
    director.value = movieDirector ? movieDirector.name : ''
    actor.value = data.credits.cast[0] ? data.credits.cast[0].name : ''
    duration.value = data.runtime ? data.runtime : ''
    poster_link.value = config.public.tmdbImagePath + data.poster_path

    const typeList = data.genres.reduce((list, genre) => {
      return [...list, genre.name]
    }, [])
    if (typeList.length !== 0) types.value = typeList.join(';')
  }

  return { autocompleteTitle, getMovie }
}
