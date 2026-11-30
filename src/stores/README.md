# Stores

Application state is managed with Pinia. Keep stores grouped by domain and define them with `defineStore` in this directory. Use Nuxt's injected services from store actions when needed; API clients and authentication services do not belong in store state.
