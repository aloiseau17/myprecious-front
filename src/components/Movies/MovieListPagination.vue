<template>
  <div ref="sentinel" class="movie-list-pagination" aria-live="polite">
    <p v-if="hasError" role="alert">
      Could not load movies.
      <button class="btn" type="button" @click="emit('retry')">Retry</button>
    </p>
    <p v-else-if="isLoading" role="status">
      {{ isLoadingNextPage ? 'Loading more movies...' : 'Loading movies...' }}
    </p>
    <button
      v-else-if="hasMovies && hasMore"
      class="btn"
      type="button"
      @click="emit('load-more')"
    >
      Load more
    </button>
    <p v-else-if="hasMovies" role="status">You've reached the end.</p>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  hasError: boolean
  hasMore: boolean
  hasMovies: boolean
  isLoading: boolean
  isLoadingNextPage: boolean
}>()
const emit = defineEmits<{
  'load-more': []
  retry: []
}>()

const sentinel = ref<HTMLDivElement | null>(null)
let observer: IntersectionObserver | undefined

function loadWhenNearEnd() {
  const element = sentinel.value
  if (
    !element ||
    !props.hasMore ||
    props.isLoading ||
    props.hasError ||
    element.getBoundingClientRect().top > window.innerHeight + 240
  )
    return

  emit('load-more')
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadWhenNearEnd()
    },
    { rootMargin: '240px 0px' }
  )

  if (sentinel.value) observer.observe(sentinel.value)
})

watch(
  () => [props.hasMore, props.isLoading, props.hasError],
  () => requestAnimationFrame(loadWhenNearEnd)
)

onBeforeUnmount(() => observer?.disconnect())
</script>

<style scoped lang="scss">
.movie-list-pagination {
  margin: 1.5rem 0 2rem;
  text-align: center;
}
</style>
