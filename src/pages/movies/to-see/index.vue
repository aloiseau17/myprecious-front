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

<script setup lang="ts">
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem.vue'
import NoMovie from '~/components/Movies/NoMovie.vue'
import Filters from '~/components/Movies/Filters.vue'
import { useManageMovieList } from '~/composables/useManageMovieList'
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
const listPath = '/movies/to-see'
const defaultParams = {
  number: 10,
  seen: false,
} as const
const { filterMovies } = useManageMovieList(defaultParams)
const movies = computed(() => moviesStore.movies)

await callOnce(
  'movies-to-see-list',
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
