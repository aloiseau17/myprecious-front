import type { UserOptions, UserPasswordUpdate } from '~/types/user'

interface UserPatchResponse {
  data?: Record<string, unknown>
  message?: string
  errors?: Record<string, string[]>
}

export async function updateUserOptions(data: UserOptions): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/user-options', { method: 'PATCH', body: data })
}

export async function updateUserEmail(data: { email: string }) {
  const { $api } = useNuxtApp()
  return $api<UserPatchResponse>('/api/user-email', {
    method: 'PATCH',
    body: data,
  })
}

export async function updateUserPassword(data: UserPasswordUpdate) {
  const { $api } = useNuxtApp()
  return $api<UserPatchResponse>('/api/user-password', {
    method: 'PATCH',
    body: data,
  })
}
