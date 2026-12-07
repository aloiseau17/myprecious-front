interface UserPatchResponse {
  data?: Record<string, unknown>
  message?: string
  errors?: Record<string, string[]>
}

export async function updateUserOptions(
  data: Record<string, string>
): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.$patch('/api/user-options', data)
}

export async function updateUserEmail(data: { email: string }) {
  const { $axios } = useNuxtApp()
  return $axios.$patch<UserPatchResponse>('/api/user-email', data)
}

export async function updateUserPassword(data: {
  old_password: string | null
  password: string | null
  password_confirmation: string | null
}) {
  const { $axios } = useNuxtApp()
  return $axios.$patch<UserPatchResponse>('/api/user-password', data)
}
