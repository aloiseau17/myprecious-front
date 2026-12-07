import { defineComponent } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MoviesToSeePage from './index.vue'
import { searchMovies } from '~/api/movies'
import { useMoviesStore } from '~/stores/movies'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/movies')

const search = vi.mocked(searchMovies)

const PageHost = defineComponent({
  template: '<Suspense><RouterView /></Suspense>',
})

describe('movies to see page', () => {
  let router: ReturnType<typeof createRouter>

  beforeEach(async () => {
    setActivePinia(createPinia())
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/movies/to-see', component: MoviesToSeePage }],
    })
    createNuxtAppStub({
      route: () => router.currentRoute.value,
    })
    const moviesStore = useMoviesStore()
    moviesStore.listPath = '/movies/to-see'
    moviesStore.currentPage = 1
    await router.push('/movies/to-see')
    await router.isReady()
  })

  afterEach(() => {
    vi.resetAllMocks()
    vi.unstubAllGlobals()
  })

  it('keeps filters available for an empty, already-loaded list', async () => {
    const wrapper = mount(PageHost, {
      global: {
        plugins: [router],
        stubs: {
          Filters: true,
          MovieItem: true,
          NoMovie: true,
        },
      },
    })
    await flushPromises()

    expect(wrapper.findComponent({ name: 'Filters' }).exists()).toBe(true)
    expect(search).not.toHaveBeenCalled()
  })
})
