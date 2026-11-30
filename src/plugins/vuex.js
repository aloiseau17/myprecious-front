import { markRaw } from 'vue'
import { createStore } from 'vuex'
import * as filters from '~/store/filters'
import * as movies from '~/store/movies'
import * as navigation from '~/store/navigation'
import * as user from '~/store/user'

export default defineNuxtPlugin({
  name: 'vuex',
  dependsOn: ['axios', 'auth'],
  setup(nuxtApp) {
    const store = createStore({
      state: () => ({
        dependencies: {
          axios: markRaw(nuxtApp.$axios),
          auth: markRaw(nuxtApp.$auth),
        },
      }),
      modules: {
        filters: { ...filters, namespaced: true },
        movies: { ...movies, namespaced: true },
        navigation: { ...navigation, namespaced: true },
        user: { ...user, namespaced: true },
      },
    })

    nuxtApp.vueApp.use(store)
    return {
      provide: {
        store,
      },
    }
  },
})
