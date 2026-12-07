export async function sendPasswordResetLink(data: {
  email: string
  url: string
}): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/password/email', { method: 'POST', body: data })
}

export async function resetPassword(data: {
  email: string
  password: string
  password_confirmation: string
  token: string
}): Promise<void> {
  const { $api } = useNuxtApp()
  await $api('/api/password/reset', { method: 'POST', body: data })
}
