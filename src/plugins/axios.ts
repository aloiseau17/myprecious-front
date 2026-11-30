import axios, { type AxiosRequestConfig, type AxiosResponse } from 'axios'

export default defineNuxtPlugin({
  name: 'axios',
  setup() {
    const config = useRuntimeConfig()
    const axiosInstance = axios.create({
      baseURL: config.public.apiUrl,
    })

    const instance = Object.assign(axiosInstance, {
      $get: async <T = unknown>(
        url: string,
        options?: AxiosRequestConfig
      ): Promise<T> => {
        const { data } = await axiosInstance.get<T>(url, options)
        return data
      },
      $post: async <T = unknown, D = unknown>(
        url: string,
        data: D,
        options?: AxiosRequestConfig<D>
      ): Promise<T> => {
        const response = await axiosInstance.post<T, AxiosResponse<T>, D>(
          url,
          data,
          options
        )
        return response.data
      },
      $patch: async <T = unknown, D = unknown>(
        url: string,
        data: D,
        options?: AxiosRequestConfig<D>
      ): Promise<T> => {
        const response = await axiosInstance.patch<T, AxiosResponse<T>, D>(
          url,
          data,
          options
        )
        return response.data
      },
    })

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
