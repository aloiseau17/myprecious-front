export async function sendPasswordResetLink(data: {
  email: string | null
  url: string
}): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/password/email', { method: 'POST', body: data })
}

export async function resetPassword(data: {
  email: string | null
  password: string | null
  password_confirmation: string | null
  token: string
}): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/password/reset', { method: 'POST', body: data })
}
