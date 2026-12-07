<template>
  <div>
    <div class="content__title">
      <h1>Seen movies</h1>
    </div>

    <ul v-if="movies.length" class="content__list">
      <li v-for="movie in movies" :key="movie.id" class="content__list__item">
        <MovieItem :movie="movie" />
      </li>
    </ul>

    <NoMovie v-else-if="!moviesStore.isLoading && !moviesStore.searchError" />

    <MovieListPagination
      :has-error="moviesStore.searchError"
      :has-more="moviesStore.hasNextPage"
      :has-movies="movies.length > 0"
      :is-loading="moviesStore.isLoading"
      :is-loading-next-page="moviesStore.isLoadingNextPage"
      @load-more="loadNextPage"
      @retry="moviesStore.retrySearch"
    />

    <Filters
      :disabled="moviesStore.isLoading"
      @filter-movies="beforeFilterMovies"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem.vue'
import MovieListPagination from '~/components/Movies/MovieListPagination.vue'
import NoMovie from '~/components/Movies/NoMovie.vue'
import Filters from '~/components/Movies/Filters.vue'
import { useManageMovieList } from '~/composables/useManageMovieList'
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
const listPath = '/movies'
const defaultParams = {
  number: 10,
  seen: true,
} as const
const { filterMovies, loadNextPage } = useManageMovieList(defaultParams)
const movies = computed(() =>
  moviesStore.listPath === listPath ? moviesStore.moviesWithRewatch(true) : []
)

await callOnce(
  'movies-seen-list',
  async () => {
    const hasLoadedList =
      moviesStore.listPath === listPath && moviesStore.currentPage > 0

    if (!hasLoadedList)
      await moviesStore.fetchMovies({
        params: defaultParams,
        newFirstRandom: true,
        listPath,
      })
  },
  { mode: 'navigation' }
)

async function beforeFilterMovies(data: Record<string, string>) {
  const resetFirstRewatch = Object.keys(data).length === 0
  await filterMovies(data, resetFirstRewatch)
}
</script>
