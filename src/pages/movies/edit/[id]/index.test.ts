import { defineComponent } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getMovie, updateMovie } from '~/api/movies'
import EditMoviePage from './index.vue'
import type { Movie } from '~/types/movie'
import { useMoviesStore } from '~/stores/movies'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/movies')

const fetchMovie = vi.mocked(getMovie)
const saveMovie = vi.mocked(updateMovie)

const PageHost = defineComponent({
  template: '<Suspense><RouterView /></Suspense>',
})

const selectedMovie: Movie = {
  id: 37,
  title: 'Arrival',
  image: null,
  rating: 'fantastic',
  seen: true,
  possession_state: 'own',
  director: { id: 1, name: 'Denis Villeneuve' },
  types: [
    { id: 1, name: 'Drama' },
    { id: 2, name: 'Science Fiction' },
  ],
  actor: 'Amy Adams',
  duration: 116,
}

describe('edit movie page', () => {
  let router: ReturnType<typeof createRouter>
  let navigateTo: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    setActivePinia(createPinia())
    fetchMovie.mockReset()
    saveMovie.mockReset()
    fetchMovie.mockResolvedValue(selectedMovie)
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/movies/edit/:id', component: EditMoviePage }],
    })
    navigateTo = vi.fn()
    vi.stubGlobal('definePageMeta', vi.fn())
    vi.stubGlobal('navigateTo', navigateTo)
    vi.stubGlobal(
      'useAsyncData',
      async (_key: string, handler: () => Promise<Movie>) => ({
        data: { value: await handler() },
        error: { value: null },
      })
    )
    createNuxtAppStub({
      runtimeConfig: { public: { tmdbImagePath: '' } },
      route: () => router.currentRoute.value,
    })
    await router.push('/movies/edit/37')
    await router.isReady()
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  it('loads the selected movie and submits an update to its ID', async () => {
    saveMovie.mockResolvedValueOnce()
    const moviesStore = useMoviesStore()
    moviesStore.movies = [selectedMovie]
    moviesStore.currentPage = 2
    moviesStore.listPath = '/movies/own'

    const wrapper = mount(PageHost, {
      global: {
        plugins: [router],
        stubs: {
          ElAutocomplete: true,
          EditPoster: true,
          NuxtLink: true,
        },
      },
    })
    await flushPromises()

    expect(fetchMovie).toHaveBeenCalledWith('37')
    expect(
      wrapper.getComponent({ name: 'ElAutocomplete' }).props('modelValue')
    ).toBe('Arrival')
    expect((wrapper.get('#director').element as HTMLInputElement).value).toBe(
      'Denis Villeneuve'
    )
    expect((wrapper.get('#types').element as HTMLInputElement).value).toBe(
      'Drama;Science Fiction'
    )
    expect((wrapper.get('#actor').element as HTMLInputElement).value).toBe(
      'Amy Adams'
    )
    expect((wrapper.get('#duration').element as HTMLInputElement).value).toBe(
      '116'
    )

    wrapper
      .getComponent({ name: 'ElAutocomplete' })
      .vm.$emit('update:modelValue', 'Arrival Updated')
    await wrapper.find('#bad').setValue()
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(saveMovie).toHaveBeenCalledTimes(1)
    const updateCall = saveMovie.mock.calls[0]
    if (!updateCall) throw new Error('Update API was not called')
    expect(updateCall[0]).toBe('37')
    const formData = updateCall[1]
    expect(formData).toBeInstanceOf(FormData)
    expect(Object.fromEntries(formData.entries())).toMatchObject({
      title: 'Arrival Updated',
      director: 'Denis Villeneuve',
      types: 'Drama;Science Fiction',
      actor: 'Amy Adams',
      duration: '116',
      rating: 'bad',
      possession_state: 'own',
      seen: 'true',
      _method: 'patch',
    })
    expect(moviesStore.movies).toEqual([])
    expect(moviesStore.currentPage).toBe(0)
    expect(moviesStore.listPath).toBeNull()
    expect(navigateTo).toHaveBeenCalledWith({ path: '/movies/37' })
  })
})
