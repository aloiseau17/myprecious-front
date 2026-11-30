<template>
  <div>
    <div class="content__title">
      <h1>Seen movies</h1>
    </div>

    <div v-if="movies.length">
      <ul class="content__list">
        <li v-for="movie in movies" :key="movie.id" class="content__list__item">
          <MovieItem :movie="movie" />
        </li>
      </ul>

      <!-- Filters -->
      <Filters @filter-movies="beforeFilterMovies" />
    </div>

    <!-- No content -->
    <NoMovie v-if="!movies.length" />
  </div>
</template>

<script setup>
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem'
import NoMovie from '~/components/Movies/NoMovie'
import Filters from '~/components/Movies/Filters'
import { useManageMovieList } from '~/composables/useManageMovieList'
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
const listPath = '/movies'
const defaultParams = {
  number: 10,
  seen: 1,
}
const { filterMovies } = useManageMovieList(defaultParams)
const movies = computed(() => moviesStore.moviesWithRewatch(true))

await callOnce(
  'movies-seen-list',
  async () => {
    const hasMovies = moviesStore.listPath === listPath && moviesStore.hasMovies

    if (!hasMovies)
      await moviesStore.fetchMovies({
        params: defaultParams,
        newFirstRandom: true,
        listPath,
      })
  },
  { mode: 'navigation' }
)

async function beforeFilterMovies(data) {
  const resetFirstRewatch = Object.keys(data).length === 0
  await filterMovies(data, resetFirstRewatch)
}
</script>
