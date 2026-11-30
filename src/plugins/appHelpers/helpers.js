import * as component from './components'

export default defineNuxtPlugin(() => ({
  provide: {
    appHelpers: component,
  },
}))
