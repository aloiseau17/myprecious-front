<template>
  <div class="content">
    <div class="content__title">
      <h1>Lost password</h1>
    </div>

    <p v-if="sent">We have e-mailed your password reset link!</p>

    <form
      :class="{ 'form--error': v$.$error }"
      class="form"
      @submit.prevent="reset"
    >
      <div v-if="error" class="errors">
        {{ error }}
      </div>

      <div class="form__group">
        <label for="email">Enter your account e-mail:</label>
        <input
          id="email"
          v-model.trim="form.email"
          name="email"
          type="email"
          placeholder="you@email.com"
          required
          @blur="v$.email.$touch()"
        />
        <div v-if="v$.email.$dirty && v$.email.required.$invalid" class="error">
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

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useVuelidate } from '@vuelidate/core'
import { required } from '@vuelidate/validators'
import { getErrorMessage } from '~/utils/errorMessage'
import { sendPasswordResetLink } from '~/api/password'

definePageMeta({ layout: 'login', auth: false })

const form = reactive({ email: '' })
const sent = ref(false)
const error = ref<string | null>(null)
const isloading = ref(false)
const v$ = useVuelidate({ email: { required } }, form)
const config = useRuntimeConfig()

async function reset() {
  error.value = null
  sent.value = false
  v$.value.$touch()

  if (v$.value.$invalid) return

  isloading.value = true
  try {
    await sendPasswordResetLink({
      email: form.email,
      url: config.public.appUrl + '/reset-password',
    })
    sent.value = true
  } catch (requestError: unknown) {
    error.value = getErrorMessage(requestError)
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
