import { afterEach, describe, expect, it, vi } from 'vitest'
import { $fetch } from 'ofetch'
import { searchMovies, updateMovie } from './movies'

function setupApi() {
  let requestedUrl = ''
  let requestMethod = 'GET'
  const fetchMock = vi.fn(
    async (input: RequestInfo | URL, init?: RequestInit) => {
      requestedUrl = String(input)
      requestMethod = init?.method ?? 'GET'
      return new Response(
        JSON.stringify({ data: [], current_page: 1, last_page: 1 }),
        { headers: { 'content-type': 'application/json' } }
      )
    }
  )

  vi.stubGlobal('fetch', fetchMock)
  vi.stubGlobal('useNuxtApp', () => ({
    $api: $fetch.create({ baseURL: 'http://api.test' }),
  }))

  return {
    fetchMock,
    get requestedUrl() {
      return requestedUrl
    },
    get requestMethod() {
      return requestMethod
    },
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('movie API', () => {
  it('uses the documented search parameter names and types', async () => {
    const api = setupApi()

    await searchMovies({
      not_in: [2],
      number: 9,
      offset: 9,
      random: true,
      seen: true,
    })

    const query = new URL(api.requestedUrl).searchParams
    expect(query.get('not_in[]')).toBe('2')
    expect(query.has('not_in')).toBe(false)
    expect(query.get('offset')).toBe('9')
    expect(query.get('number')).toBe('9')
    expect(query.get('random')).toBe('true')
    expect(query.get('seen')).toBe('true')
  })

  it('serializes false search filters as false', async () => {
    const api = setupApi()

    await searchMovies({ random: false, seen: false })

    const query = new URL(api.requestedUrl).searchParams
    expect(query.get('random')).toBe('false')
    expect(query.get('seen')).toBe('false')
  })

  it('updates movies using PATCH without a method override', async () => {
    const api = setupApi()

    await updateMovie(37, new FormData())

    expect(api.requestMethod).toBe('PATCH')
    expect(api.requestedUrl).toBe('http://api.test/api/movies/37')
  })
})
