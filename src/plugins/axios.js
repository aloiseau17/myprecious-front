import axios from 'axios'

export default defineNuxtPlugin({
  name: 'axios',
  setup() {
    const config = useRuntimeConfig()
    const instance = axios.create({
      baseURL: config.public.apiUrl,
    })

    instance.$get = async (url, options) =>
      (await instance.get(url, options)).data
    instance.$post = async (url, data, options) =>
      (await instance.post(url, data, options)).data
    instance.$patch = async (url, data, options) =>
      (await instance.patch(url, data, options)).data

    instance.interceptors.response.use((response) => {
      if (response.data && typeof response.data === 'object') {
        response.data.status = response.status
      } else {
        response.data = { status: response.status }
      }

      return response
    })

    return {
      provide: {
        axios: instance,
      },
    }
  },
})
