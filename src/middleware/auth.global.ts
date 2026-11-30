export default defineNuxtRouteMiddleware((to) => {
  const { $auth } = useNuxtApp()

  if (to.meta.auth === false) {
    if ($auth.$state.user && to.path === '/login') {
      return navigateTo('/movies')
    }

    return
  }

  if (!$auth.$state.user) {
    return navigateTo('/login')
  }
})
