<template>
  <div>
    <div class="back-btn__wrapper">
      <nuxt-link :to="lastPage" class="back-btn">
        <img src="/images/back.svg" alt="Back button" />
      </nuxt-link>
    </div>

    <div class="content__title-wrapper">
      <h1 class="content__title">Manage settings</h1>
    </div>

    <form class="form" @submit.prevent="updateUserSettings">
      <div class="form__group">
        <label for="order">List order</label>
        <select v-model="orderSelected" name="order">
          <option value="created_at__desc">Most recent first</option>
          <option value="created_at__asc">Older first</option>
          <option value="title__asc">Alphabetical order</option>
          <option value="title__desc">Alphabetical order (reverse)</option>
        </select>
      </div>

      <div class="form__footer">
        <button class="btn" type="submit">Update</button>
        <nuxt-link :to="lastPage" class="form__cancel back-btn">
          cancel
        </nuxt-link>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useMoviesStore } from '~/stores/movies'
import { useNavigationStore } from '~/stores/navigation'
import { useUserStore } from '~/stores/user'

definePageMeta({ layout: 'form' })

const { $auth } = useNuxtApp()
const moviesStore = useMoviesStore()
const navigationStore = useNavigationStore()
const userStore = useUserStore()
const orderSelected = ref<string | null>(null)
const lastPage = computed(() => navigationStore.savedPage)
const user = computed(() => $auth.$state.user)
const order = computed(() => {
  if (!user.value?.user_options) return 'created_at__desc'

  return (
    user.value.user_options.list_order_by +
    '__' +
    user.value.user_options.list_order
  ).toLowerCase()
})

onMounted(() => {
  orderSelected.value = order.value
})

async function updateUserSettings() {
  if (!orderSelected.value) return

  const [list_order_by, list_order] = orderSelected.value.split('__')
  if (!list_order_by || !list_order)
    throw new Error('Invalid list order setting')

  const data = {
    list_order_by,
    list_order,
  }
  await userStore.updateSettings(data)
  await $auth.fetchUser() // update auth store

  moviesStore.resetMoviesList()
  await navigateTo({
    path: navigationStore.savedPage.path,
  })
}
</script>
