import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FetchError } from 'ofetch'
import { createMovie } from '~/api/movies'
import AddMoviePage from './index.vue'
import { useMoviesStore } from '~/stores/movies'
import { useNavigationStore } from '~/stores/navigation'
import { createMovie as movie } from '~/test-utils/movie'
import { createNuxtAppStub } from '~/test-utils/nuxt'

vi.mock('~/api/movies')

const create = vi.mocked(createMovie)

describe('add movie page', () => {
  let router: ReturnType<typeof createRouter>
  let navigateTo: ReturnType<typeof vi.fn>

  beforeEach(async () => {
    setActivePinia(createPinia())
    create.mockReset()
    router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/movies/add', component: AddMoviePage }],
    })
    navigateTo = vi.fn()
    vi.stubGlobal('definePageMeta', vi.fn())
    vi.stubGlobal('navigateTo', navigateTo)
    createNuxtAppStub({
      runtimeConfig: { public: { tmdbImagePath: '' } },
      route: () => router.currentRoute.value,
    })
    await router.push('/movies/add')
    await router.isReady()
  })

  afterEach(() => {
    vi.clearAllMocks()
    vi.unstubAllGlobals()
  })

  async function mountPage() {
    const wrapper = mount(AddMoviePage, {
      global: {
        plugins: [router],
        stubs: {
          ElAutocomplete: true,
          EditPoster: true,
        },
      },
    })
    await flushPromises()
    return wrapper
  }

  async function submitMovie() {
    create.mockResolvedValueOnce()
    const moviesStore = useMoviesStore()
    moviesStore.movies = [movie(1, 'Arrival')]
    moviesStore.currentPage = 2
    moviesStore.lastPage = 4
    moviesStore.listPath = '/movies'

    const wrapper = await mountPage()
    wrapper
      .getComponent({ name: 'ElAutocomplete' })
      .vm.$emit('update:modelValue', 'The Lord of the Rings')
    await wrapper.find('#director').setValue('Peter Jackson')
    await wrapper.find('#types').setValue('Fantasy;Adventure')
    await wrapper.find('#actor').setValue('Elijah Wood')
    await wrapper.find('#duration').setValue('178')
    await wrapper.find('#fantastic').setValue()
    await wrapper.find('#seen').setValue()
    await wrapper.get('button[type="button"]').trigger('click')
    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(create).toHaveBeenCalledTimes(1)
    const createCall = create.mock.calls[0]
    if (!createCall) throw new Error('Create API was not called')
    const formData = createCall[0]
    expect(formData).toBeInstanceOf(FormData)
    expect(Object.fromEntries(formData.entries())).toEqual({
      title: 'The Lord of the Rings',
      director: 'Peter Jackson',
      types: 'Fantasy;Adventure',
      actor: 'Elijah Wood',
      duration: '178',
      rating: 'fantastic',
      possession_state: 'own',
      seen: 'true',
    })
    expect(moviesStore.movies).toEqual([])
    expect(moviesStore.currentPage).toBe(0)
    expect(moviesStore.lastPage).toBe(1)
    expect(moviesStore.listPath).toBeNull()
  }

  it('returns to the saved list after creating a movie', async () => {
    useNavigationStore().savePage({ path: '/movies/own' })

    await submitMovie()

    expect(navigateTo).toHaveBeenCalledWith({ path: '/movies/own' })
  })

  it('returns to /movies when no other list has been saved', async () => {
    expect(useNavigationStore().savedPage.path).toBe('/movies')

    await submitMovie()

    expect(navigateTo).toHaveBeenCalledWith({ path: '/movies' })
  })

  it('shows validation errors and clears the loading state after failure', async () => {
    const error = new FetchError('Validation failed')
    Object.assign(error, {
      data: { errors: { title: ['The title is required'] } },
    })
    create.mockRejectedValueOnce(error)
    const wrapper = await mountPage()

    await wrapper.find('form').trigger('submit')
    await flushPromises()

    expect(wrapper.text()).toContain('title:')
    expect(wrapper.text()).toContain('The title is required')
    expect(wrapper.get('button[type="submit"]').classes()).not.toContain(
      'loading'
    )
    expect(wrapper.find('.lds-dual-ring').exists()).toBe(false)
  })

  it('does not send another request while the first submission is pending', async () => {
    const { promise, resolve } = Promise.withResolvers<void>()
    create.mockReturnValueOnce(promise)
    const wrapper = await mountPage()
    const form = wrapper.find('form')

    await form.trigger('submit')
    await form.trigger('submit')

    expect(create).toHaveBeenCalledTimes(1)
    expect(wrapper.get('button[type="submit"]').classes()).toContain('loading')

    resolve()
    await flushPromises()
  })
})
