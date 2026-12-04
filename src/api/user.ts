export async function updateUserOptions(
  data: Record<string, string>
): Promise<void> {
  const { $axios } = useNuxtApp()
  await $axios.patch('/api/user-options', data)
}

export async function updateUserEmail(data: { email: string }) {
  const { $axios } = useNuxtApp()
  const { data: responseData } = await $axios.patch('/api/user-email', data)
  return responseData
}

export async function updateUserPassword(data: {
  old_password: string | null
  password: string | null
  password_confirmation: string | null
}) {
  const { $axios } = useNuxtApp()
  const { data: responseData } = await $axios.patch('/api/user-password', data)
  return responseData
}
