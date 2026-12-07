import type { User } from '~/types/user'

export interface AuthTokens {
  access_token?: string
  refresh_token?: string
  expires_in?: number
}

export async function login(
  data: Record<string, unknown>
): Promise<AuthTokens> {
  const { $axios } = useNuxtApp()
  const { data: responseData } = await $axios.post<AuthTokens>(
    '/api/login',
    data
  )
  return responseData
}

export async function refreshLogin(refreshToken: string): Promise<AuthTokens> {
  const { $axios } = useNuxtApp()
  const { data: responseData } = await $axios.post<AuthTokens>(
    '/api/refresh-login',
    {
      refresh_token: refreshToken,
    }
  )
  return responseData
}

export async function getAuthUser(): Promise<User> {
  const { $axios } = useNuxtApp()
  const { data } = await $axios.get<User>('/api/user')
  return data
}

export async function logout(): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.post('/api/logout')
}
