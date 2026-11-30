import * as component from './components/index'

export default defineNuxtPlugin(() => ({
  provide: {
    appHelpers: component,
  },
}))
