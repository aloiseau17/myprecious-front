import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import NoMovie from './NoMovie.vue'

const NuxtLinkStub = defineComponent({
  props: {
    to: {
      type: String,
      required: true,
    },
  },
  template: '<a :href="to"><slot /></a>',
})

describe('NoMovie', () => {
  it('renders the empty state and movie creation link', () => {
    const wrapper = mount(NoMovie, {
      global: {
        stubs: {
          NuxtLink: NuxtLinkStub,
        },
      },
    })

    expect(wrapper.get('.no-movie p').text()).toBe("This's quite empty here...")
    expect(wrapper.get('img').attributes()).toMatchObject({
      src: '/images/add_first.svg',
      alt: 'Come on, add your movie',
    })
    expect(wrapper.get('a').text()).toBe('Add movie')
    expect(wrapper.get('a').attributes('href')).toBe('/movies/add')
  })
})
