import { defineComponent } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MoviesPage from './index.vue'
import { searchMovies } from '~/api/movies'
import { useMoviesStore } from '~/stores/movies'
import { createMovie as movie } from '~/test-utils/movie'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/movies')

const search = vi.mocked(searchMovies)

const api = vi.fn()

const PageHost = defineComponent({
  template: '<Suspense><RouterView /></Suspense>',
})

describe('seen movies page', () => {
  let router: ReturnType<typeof createRouter>

  beforeEach(async () => {
    setActivePinia(createPinia())
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/movies', component: MoviesPage }],
    })
    createNuxtAppStub({
      api,
      runtimeConfig: { public: { posterStorageUrl: '' } },
      route: () => router.currentRoute.value,
    })

    const store = useMoviesStore()
    store.listPath = '/movies'
    store.firstRewatch = movie(1, 'The Matrix')
    store.movies = [movie(2, 'Arrival')]
    await router.push('/movies')
    await router.isReady()
  })

  afterEach(() => {
    vi.resetAllMocks()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  it('shows the empty state when the list has no movies', async () => {
    search
      .mockResolvedValueOnce({ current_page: 1, last_page: 1 })
      .mockResolvedValueOnce({ data: [], current_page: 1, last_page: 1 })
    const store = useMoviesStore()
    store.listPath = null
    store.firstRewatch = null
    store.movies = []

    const wrapper = mount(PageHost, {
      global: {
        plugins: [router],
        stubs: {
          MovieItem: true,
          Filters: true,
        },
      },
    })
    await flushPromises()

    expect(wrapper.text()).toContain("This's quite empty here...")
    expect(wrapper.findComponent({ name: 'MovieItem' }).exists()).toBe(false)
  })

  it('passes the rewatch movie first to the movie items', async () => {
    const wrapper = mount(PageHost, {
      global: {
        plugins: [router],
        stubs: {
          MovieItem: true,
          Filters: true,
          NoMovie: true,
        },
      },
    })
    await flushPromises()

    expect(
      wrapper
        .findAllComponents({ name: 'MovieItem' })
        .map((item) => item.props('movie').title)
    ).toEqual(['The Matrix', 'Arrival'])
    expect(api).not.toHaveBeenCalled()
  })
})
