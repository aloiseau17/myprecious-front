import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

type AuthMiddleware = typeof import('./auth.global').default

describe('authentication route middleware', () => {
  let middleware: AuthMiddleware

  beforeAll(async () => {
    vi.stubGlobal('defineNuxtRouteMiddleware', (callback: unknown) => callback)
    middleware = (await import('./auth.global')).default
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function setup(user: { email: string } | null = null) {
    const navigateTo = vi.fn()
    vi.stubGlobal('navigateTo', navigateTo)
    vi.stubGlobal('useNuxtApp', () => ({
      $auth: { $state: { user } },
    }))

    return {
      navigateTo,
      runMiddleware(path: string, meta: Record<string, unknown>) {
        const to = { path, meta } as Parameters<AuthMiddleware>[0]
        const from = { path: '/', meta: {} } as Parameters<AuthMiddleware>[1]
        return middleware(to, from)
      },
    }
  }

  it('redirects guests from protected pages to login', () => {
    const { navigateTo, runMiddleware } = setup()

    runMiddleware('/movies', {})
    expect(navigateTo).toHaveBeenCalledWith('/login')
  })

  it('allows authenticated users to access protected pages', () => {
    const { navigateTo, runMiddleware } = setup({
      email: 'user@example.com',
    })

    runMiddleware('/movies', {})
    expect(navigateTo).not.toHaveBeenCalled()
  })

  it('redirects authenticated users away from login', () => {
    const { navigateTo, runMiddleware } = setup({
      email: 'user@example.com',
    })

    runMiddleware('/login', { auth: false })
    expect(navigateTo).toHaveBeenCalledWith('/movies')
  })

  it('allows guests to access login', () => {
    const { navigateTo, runMiddleware } = setup()

    runMiddleware('/login', { auth: false })
    expect(navigateTo).not.toHaveBeenCalled()
  })
})
