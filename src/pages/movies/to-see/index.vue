<template>
  <div>
    <div class="content__title">
      <h1>Movies to see</h1>
    </div>

    <div v-if="movies.length">
      <ul class="content__list">
        <li v-for="movie in movies" :key="movie.id" class="content__list__item">
          <MovieItem :movie="movie" />
        </li>
      </ul>

      <!-- Filters -->
      <Filters @filter-movies="filterMovies" />
    </div>

    <!-- No content -->
    <NoMovie v-if="!movies.length" />
  </div>
</template>

<script>
import MovieItem from '~/components/Movies/MovieItem'
import NoMovie from '~/components/Movies/NoMovie'
import Filters from '~/components/Movies/Filters'
import { mapState } from 'vuex'
import ManageMovieList from '~/mixins/manageMovieList'

export default {
  components: { MovieItem, Filters, NoMovie },
  mixins: [ManageMovieList],
  async setup() {
    const { $store: store } = useNuxtApp()
    const listPath = '/movies/to-see'

    // Define parameters use for first movie catch
    // and then pagination and filter
    const defaultParams = {
      number: 10,
      seen: 0,
    }

    await callOnce(
      'movies-to-see-list',
      async () => {
        const hasMovies =
          store.getters['movies/getListPath'] === listPath &&
          store.getters['movies/hasMovies']

        if (!hasMovies)
          await store.dispatch('movies/fetchMovies', {
            params: defaultParams,
            listPath,
          })
      },
      { mode: 'navigation' }
    )

    return { defaultParams }
  },
  computed: {
    ...mapState('movies', [
      'movies',
      'firstRewatch',
      'currentPage',
      'lastPage',
    ]),
  },
}
</script>
