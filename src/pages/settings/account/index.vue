<template>
  <div class="content__inner">
    <div class="back-btn__wrapper">
      <nuxt-link :to="lastPage" class="back-btn">
        <img src="/images/back.svg" alt="Back button" />
      </nuxt-link>
    </div>

    <div class="content__title-wrapper">
      <h1 class="content__title">My account</h1>
    </div>

    <div class="settings__block">
      <EmailForm />
    </div>

    <div class="settings__block">
      <PasswordForm />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import EmailForm from '~/components/User/EmailForm.vue'
import PasswordForm from '~/components/User/PasswordForm.vue'

import { useNavigationStore } from '~/stores/navigation'

definePageMeta({ layout: 'form' })

const navigationStore = useNavigationStore()
const lastPage = computed(() => navigationStore.savedPage)
</script>

<style scoped lang="scss">
.settings {
  &__block {
    margin-bottom: 35px;
  }
}
</style>
