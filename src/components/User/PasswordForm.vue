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
        <label for="old_password">Old password</label>
        <input
          id="old_password"
          v-model="old_password"
          type="password"
          required
        />
      </div>

      <div class="form__group">
        <label for="new_password">New password</label>
        <input
          id="new_password"
          v-model="password"
          type="password"
          minlength="6"
          required
        />
      </div>

      <div class="form__group">
        <label for="password_confirmation">Confirm password</label>
        <input
          id="password_confirmation"
          v-model="password_confirmation"
          type="password"
          minlength="6"
          required
        />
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

const userStore = useUserStore()
const old_password = ref('')
const password = ref('')
const password_confirmation = ref('')
const loading = ref(false)
const errors = ref<Record<string, string[]> | null>(null)
const message = ref<string | null>(null)

async function updateUserSettings() {
  loading.value = true
  message.value = null
  errors.value = null

  const data = {
    old_password: old_password.value,
    password: password.value,
    password_confirmation: password_confirmation.value,
  }
  const responseError = await userStore.updatePassword(data)

  loading.value = false

  if (responseError?.errors) {
    message.value = responseError.message ?? null
    errors.value = responseError.errors
  }
}
</script>
