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

    <p v-else-if="!moviesStore.isLoading && !moviesStore.searchError">
      No movies found.
    </p>

    <MovieListPagination
      :has-error="moviesStore.searchError"
      :has-more="moviesStore.hasNextPage"
      :has-movies="movies.length > 0"
      :is-loading="moviesStore.isLoading"
      :is-loading-next-page="moviesStore.isLoadingNextPage"
      @load-more="loadNextPage"
      @retry="moviesStore.retrySearch"
    />

    <Filters :disabled="moviesStore.isLoading" @filter-movies="filterMovies" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import MovieItem from '~/components/Movies/MovieItem.vue'
import MovieListPagination from '~/components/Movies/MovieListPagination.vue'
import Filters from '~/components/Movies/Filters.vue'
import { useManageMovieList } from '~/composables/useManageMovieList'
import { useMoviesStore } from '~/stores/movies'

const moviesStore = useMoviesStore()
const listPath = '/movies/to-buy'
const defaultParams = {
  number: 10,
  possession_state: 'to_own',
} as const
const { filterMovies, loadNextPage } = useManageMovieList(defaultParams)
const movies = computed(() =>
  moviesStore.listPath === listPath ? moviesStore.movies : []
)

await callOnce(
  'movies-to-buy-list',
  async () => {
    const hasLoadedList =
      moviesStore.listPath === listPath && moviesStore.currentPage > 0

    if (!hasLoadedList)
      await moviesStore.fetchMovies({
        params: defaultParams,
        listPath,
      })
  },
  { mode: 'navigation' }
)
</script>
