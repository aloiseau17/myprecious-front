import { defineComponent } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { searchMovies } from '~/api/movies'
import { useManageMovieList } from './useManageMovieList'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/movies')

const search = vi.mocked(searchMovies)

const MovieListHost = defineComponent({
  setup() {
    const { filterMovies, loadNextPage } = useManageMovieList({
      number: 10,
      seen: false,
    })

    return { filterMovies, loadNextPage }
  },
  template: `
    <button @click="filterMovies({ rating: 'bad' })">Filter</button>
    <button @click="loadNextPage">Load next</button>
  `,
})

async function setup() {
  setActivePinia(createPinia())
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/movies/to-see', component: MovieListHost }],
  })
  createNuxtAppStub({ route: () => router.currentRoute.value })
  await router.push('/movies/to-see')
  await router.isReady()
  const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  const wrapper = mount(MovieListHost, { global: { plugins: [router] } })

  return { wrapper, scrollTo }
}

describe('useManageMovieList', () => {
  afterEach(() => {
    vi.resetAllMocks()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('returns to the top when the list mounts and a filter succeeds', async () => {
    search.mockResolvedValueOnce({
      data: [],
      current_page: 1,
      last_page: 1,
    })
    const { wrapper, scrollTo } = await setup()
    scrollTo.mockClear()

    await wrapper.get('button').trigger('click')
    await flushPromises()

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
  })
})
