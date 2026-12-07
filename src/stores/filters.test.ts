import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useFiltersStore } from './filters'

describe('filters store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('exposes accepted filter values', () => {
    const store = useFiltersStore()

    store.saveValues({
      rating: 'fantastic',
      types: 'Fantasy',
      director: 'Peter Jackson',
      first_letter: 'A',
    })

    expect(store.values).toEqual({
      rating: 'fantastic',
      types: 'Fantasy',
      director: 'Peter Jackson',
      first_letter: 'A',
    })
  })

  it('clears filter values when they are omitted or unsupported', () => {
    const store = useFiltersStore()
    store.saveValues({
      rating: 'bad',
      types: 'Drama',
      director: 'Jane Campion',
      first_letter: 'B',
    })

    store.saveValues({ rating: 'unknown', types: '', director: '' })

    expect(store.values).toEqual({
      rating: null,
      types: null,
      director: null,
      first_letter: null,
    })
  })
})
