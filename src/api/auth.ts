import type { User } from '~/types/user'

export interface AuthTokens {
  access_token?: string
  refresh_token?: string
  expires_in?: number
}

export interface LoginCredentials {
  username: string
  password: string
}

export async function login(data: LoginCredentials): Promise<AuthTokens> {
  const { $api } = useNuxtApp()
  return $api<AuthTokens>('/api/login', { method: 'POST', body: data })
}

export async function refreshLogin(refreshToken: string): Promise<AuthTokens> {
  const { $api } = useNuxtApp()
  return $api<AuthTokens>('/api/refresh-login', {
    method: 'POST',
    body: { refresh_token: refreshToken },
  })
}

export async function getAuthUser(): Promise<User> {
  const { $api } = useNuxtApp()
  return $api<User>('/api/user')
}

export async function logout(): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/logout', { method: 'POST' })
}
