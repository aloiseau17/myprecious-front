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

<script setup>
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem'
import Filters from '~/components/Movies/Filters'
import { useManageMovieList } from '~/composables/useManageMovieList'

const { $store } = useNuxtApp()
const listPath = '/movies/to-buy'
const defaultParams = {
  number: 10,
  possession_state: 'to_own',
}
const { filterMovies } = useManageMovieList(defaultParams)
const movies = computed(() => $store.state.movies.movies)

await callOnce(
  'movies-to-buy-list',
  async () => {
    const hasMovies =
      $store.getters['movies/getListPath'] === listPath &&
      $store.getters['movies/hasMovies']

    if (!hasMovies)
      await $store.dispatch('movies/fetchMovies', {
        params: defaultParams,
        listPath,
      })
  },
  { mode: 'navigation' }
)
</script>
