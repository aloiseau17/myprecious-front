import { describe, expect, it } from 'vitest'
import { FetchError } from 'ofetch'
import { getErrorMessage } from './errorMessage'

describe('getErrorMessage', () => {
  it('returns a string API error response', () => {
    const error = new FetchError('Request failed')
    Object.assign(error, { data: 'The service is unavailable' })

    expect(getErrorMessage(error)).toBe('The service is unavailable')
  })

  it('returns a message from an object API error response', () => {
    const error = new FetchError('Request failed')
    Object.assign(error, { data: { message: 'Invalid credentials' } })

    expect(getErrorMessage(error)).toBe('Invalid credentials')
  })

  it('falls back to the Error message and then a generic message', () => {
    expect(getErrorMessage(new Error('Connection failed'))).toBe(
      'Connection failed'
    )
    expect(getErrorMessage({ reason: 'unknown' })).toBe(
      'An unexpected error occurred'
    )
  })
})
