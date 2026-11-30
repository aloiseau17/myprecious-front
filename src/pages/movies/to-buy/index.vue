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

<script setup lang="ts">
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem.vue'
import Filters from '~/components/Movies/Filters.vue'
import { useManageMovieList } from '~/composables/useManageMovieList'
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
const listPath = '/movies/to-buy'
const defaultParams = {
  number: 10,
  possession_state: 'to_own',
} as const
const { filterMovies } = useManageMovieList(defaultParams)
const movies = computed(() => moviesStore.movies)

await callOnce(
  'movies-to-buy-list',
  async () => {
    const hasMovies = moviesStore.listPath === listPath && moviesStore.hasMovies

    if (!hasMovies)
      await moviesStore.fetchMovies({
        params: defaultParams,
        listPath,
      })
  },
  { mode: 'navigation' }
)
</script>
