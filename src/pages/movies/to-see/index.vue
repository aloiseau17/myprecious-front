<template>
  <div>
    <div class="content__title">
      <h1>Movies to see</h1>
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

    <Filters :disabled="moviesStore.isLoading" @filter-movies="filterMovies" />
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
const listPath = '/movies/to-see'
const defaultParams = {
  number: 10,
  seen: false,
} as const
const { filterMovies, loadNextPage } = useManageMovieList(defaultParams)
const movies = computed(() =>
  moviesStore.listPath === listPath ? moviesStore.movies : []
)

await callOnce(
  'movies-to-see-list',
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
