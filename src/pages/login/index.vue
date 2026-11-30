<template>
  <div class="content">
    <div class="title__wrapper">
      <h1>Login</h1>
    </div>

    <form
      :class="{ 'form--error': v$.$error }"
      class="form"
      @submit.prevent="login"
    >
      <div v-if="error" class="errors">
        {{ error }}
      </div>

      <div class="form__group">
        <input
          id="email"
          v-model.trim="form.username"
          name="email"
          type="text"
          placeholder="Email"
          @blur="v$.username.$touch()"
        />
        <div
          v-if="v$.username.$dirty && v$.username.required.$invalid"
          class="error"
        >
          Field is required
        </div>
      </div>

      <div class="form__group">
        <input
          id="password"
          v-model="form.password"
          name="password"
          type="password"
          placeholder="Password"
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
          Login
          <div v-if="isloading" class="lds-dual-ring" />
        </button>
      </div>
    </form>

    <small>
      <nuxt-link to="/lost-password">Lost password</nuxt-link>
    </small>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'

definePageMeta({ layout: 'login', auth: false })

const form = reactive({
  username: null,
  password: null,
})
const error = ref(null)
const isloading = ref(false)
const v$ = useVuelidate(
  {
    username: { required },
    password: { required },
  },
  form
)
const { $auth } = useNuxtApp()

async function login() {
  error.value = null
  v$.value.$touch()

  if (v$.value.$invalid) return

  isloading.value = true
  try {
    await $auth.loginWith('myprecious', {
      data: {
        username: form.username,
        password: form.password,
      },
    })
  } catch (loginError) {
    isloading.value = false
    const responseData = loginError.response?.data
    error.value =
      typeof responseData === 'string'
        ? responseData
        : responseData?.message || loginError.message
  }
}
</script>

<style scoped lang="scss">
.content {
  display: flex;
  flex: 1;
  flex-direction: column;
  color: red;

  @include mq('tablet') {
    width: 300px;
    margin: 0 auto;
  }
}

form {
  flex: 1 0 auto;
  margin-bottom: 20px;

  @include mq('tablet') {
    flex: none;
  }
}

small {
  font-size: 11px;

  @include mq('tablet') {
    font-size: 14px;
  }
}
</style>
