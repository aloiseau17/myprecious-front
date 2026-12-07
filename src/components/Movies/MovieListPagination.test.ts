import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import MovieListPagination from './MovieListPagination.vue'

function setup(
  props = {
    hasError: false,
    hasMore: true,
    hasMovies: true,
    isLoading: false,
    isLoadingNextPage: false,
  }
) {
  let triggerIntersection: (() => void) | null = null

  class TestIntersectionObserver implements IntersectionObserver {
    readonly root: Element | Document | null = null
    readonly rootMargin = ''
    readonly scrollMargin = ''
    readonly thresholds: number[] = []
    private readonly callback: IntersectionObserverCallback

    constructor(callback: IntersectionObserverCallback) {
      this.callback = callback
      triggerIntersection = () => {
        const rect = new DOMRect()
        this.callback(
          [
            {
              boundingClientRect: rect,
              intersectionRatio: 1,
              intersectionRect: rect,
              isIntersecting: true,
              rootBounds: null,
              target: document.createElement('div'),
              time: 0,
            },
          ],
          this
        )
      }
    }

    observe = vi.fn()
    disconnect = vi.fn()
    unobserve = vi.fn()
    takeRecords = vi.fn(() => [])
  }

  vi.stubGlobal('IntersectionObserver', TestIntersectionObserver)
  const wrapper = mount(MovieListPagination, { props })

  return {
    wrapper,
    triggerIntersection: () => triggerIntersection?.(),
  }
}

describe('MovieListPagination', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('loads more from the button or when the sentinel nears the viewport', async () => {
    const { wrapper, triggerIntersection } = setup()

    expect(wrapper.get('button').text()).toBe('Load more')
    await wrapper.get('button').trigger('click')
    triggerIntersection()

    expect(wrapper.emitted('load-more')).toHaveLength(2)
  })

  it('shows loading, retry, and end-of-list feedback', async () => {
    const { wrapper, triggerIntersection } = setup({
      hasError: true,
      hasMore: true,
      hasMovies: true,
      isLoading: false,
      isLoadingNextPage: false,
    })

    expect(wrapper.get('[role="alert"]').text()).toContain(
      'Could not load movies.'
    )
    await wrapper.get('button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)

    await wrapper.setProps({
      hasError: false,
      hasMore: false,
      hasMovies: false,
      isLoading: true,
      isLoadingNextPage: false,
    })
    expect(wrapper.get('[role="status"]').text()).toBe('Loading movies...')

    await wrapper.setProps({
      hasError: false,
      hasMore: true,
      hasMovies: true,
      isLoading: true,
      isLoadingNextPage: true,
    })
    expect(wrapper.get('[role="status"]').text()).toBe('Loading more movies...')
    triggerIntersection()
    expect(wrapper.emitted('load-more')).toBeUndefined()

    await wrapper.setProps({
      hasError: false,
      hasMore: false,
      hasMovies: true,
      isLoading: false,
      isLoadingNextPage: false,
    })
    expect(wrapper.get('[role="status"]').text()).toBe(
      "You've reached the end."
    )
  })
})
