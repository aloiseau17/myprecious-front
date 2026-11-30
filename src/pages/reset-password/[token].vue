<template>
  <div class="content">
    <div class="content__title">
      <h1>Reset password</h1>
    </div>

    <form
      :class="{ 'form--error': v$.$error }"
      class="form"
      @submit.prevent="reset"
    >
      <div v-if="error" class="errors">
        {{ error }}
      </div>

      <input id="token" v-model="form.token" name="token" type="hidden" />

      <div class="form__group">
        <label for="email">Mail</label>
        <input
          id="email"
          v-model.trim="form.email"
          name="email"
          type="text"
          placeholder="you@email.com"
          @blur="v$.email.$touch()"
        />
        <div v-if="v$.email.$dirty && v$.email.required.$invalid" class="error">
          Field is required
        </div>
      </div>

      <div class="form__group">
        <label for="password">New password</label>
        <input
          id="password"
          v-model.trim="form.password"
          name="password"
          type="password"
          @blur="v$.password.$touch()"
        />
        <div
          v-if="v$.password.$dirty && v$.password.required.$invalid"
          class="error"
        >
          Field is required
        </div>
      </div>

      <div class="form__footer">
        <button
          :disabled="isloading"
          :class="{ loading: isloading }"
          class="btn"
          type="submit"
        >
          Reset password
          <div v-if="isloading" class="lds-dual-ring" />
        </button>
        <nuxt-link to="/login" class="form__cancel">cancel</nuxt-link>
      </div>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'

definePageMeta({ layout: 'login', auth: false })

const route = useRoute()
const { $axios } = useNuxtApp()
const form = reactive({
  email: null,
  password: null,
  token: route.params.token,
})
const error = ref(null)
const isloading = ref(false)
const v$ = useVuelidate(
  {
    email: { required },
    password: { required },
  },
  form
)

async function reset() {
  error.value = null
  v$.value.$touch()

  if (v$.value.$invalid) return

  isloading.value = true
  try {
    await $axios.$post('/api/password/reset', {
      email: form.email,
      password: form.password,
      password_confirmation: form.password,
      token: form.token,
    })
    await navigateTo('/login')
  } catch (requestError) {
    const responseData = requestError.response?.data
    error.value =
      typeof responseData === 'string'
        ? responseData
        : responseData?.message || requestError.message
  } finally {
    isloading.value = false
  }
}
</script>

<style scoped lang="scss">
.content {
  display: flex;
  flex: 1;
  flex-direction: column;

  @include mq('tablet') {
    width: 300px;
    margin: 0 auto;
  }
}
</style>
