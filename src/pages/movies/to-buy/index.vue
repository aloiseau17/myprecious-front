<template>
  <div>
    <div class="content__title">
      <h1>Movies to buy</h1>
    </div>

    <ul v-if="movies.length" class="content__list">
      <li v-for="movie in movies" :key="movie.id" class="content__list__item">
        <MovieItem :movie="movie" />
      </li>
    </ul>

    <!-- No content -->
    <p v-if="!movies.length">No movies found.</p>

    <!-- Filters -->
    <Filters @filter-movies="filterMovies" />
  </div>
</template>

<script>
import MovieItem from '~/components/Movies/MovieItem'
import Filters from '~/components/Movies/Filters'
import { mapState } from 'vuex'
import ManageMovieList from '~/mixins/manageMovieList'

export default {
  components: { MovieItem, Filters },
  mixins: [ManageMovieList],
  async setup() {
    const { $store: store } = useNuxtApp()
    const listPath = '/movies/to-buy'

    // Define parameters use for first movie catch
    // and then pagination and filter
    const defaultParams = {
      number: 10,
      possession_state: 'to_own',
    }

    await callOnce(
      'movies-to-buy-list',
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
