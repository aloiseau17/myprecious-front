export async function sendPasswordResetLink(data: {
  email: string | null
  url: string
}): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.$post('/api/password/email', data)
}

export async function resetPassword(data: {
  email: string | null
  password: string | null
  password_confirmation: string | null
  token: string
}): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.$post('/api/password/reset', data)
}
