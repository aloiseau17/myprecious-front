<template>
  <div>
    <div v-if="errors">
      <ul>
        <li v-for="(errorLine, key) in errors" :key="key">
          {{ key }}
          <ul>
            <li v-for="(line, index) in errorLine" :key="index">
              {{ line }}
            </li>
          </ul>
        </li>
      </ul>
    </div>

    <form class="form" @submit.prevent="updateUserSettings">
      <div class="form__group">
        <label for="email">Email</label>
        <input v-model="email" type="email" required />
      </div>

      <div class="form__footer">
        <button
          :disable="loading"
          :class="{ loading: loading }"
          class="btn"
          type="submit"
        >
          Update
          <div v-if="loading" class="lds-dual-ring" />
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '~/stores/user'

const { $auth } = useNuxtApp()
const userStore = useUserStore()
const email = ref<string>($auth.$state.user?.email ?? '')
const loading = ref(false)
const errors = ref<Record<string, string[]> | null>(null)
const message = ref<string | null>(null)

async function updateUserSettings() {
  loading.value = true
  message.value = null
  errors.value = null

  const data = {
    email: email.value,
  }
  const responseError = await userStore.updateEmail(data)

  loading.value = false

  if (responseError?.errors) {
    message.value = responseError.message ?? null
    errors.value = responseError.errors
  } else {
    await $auth.fetchUser() // update auth store
  }
}
</script>
