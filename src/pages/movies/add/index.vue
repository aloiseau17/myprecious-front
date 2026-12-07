<template>
  <div>
    <div class="content__title-wrapper">
      <h1 class="content__title">Add movie</h1>
    </div>

    <ul v-if="errors">
      <li v-for="(error, key) in errors" :key="key">{{ key }}: {{ error }}</li>
    </ul>

    <form class="form form__column" @submit.prevent="addMovie">
      <div class="form__left">
        <fieldset>
          <legend>Movie</legend>

          <div class="form__group">
            <label for="title">Title</label>
            <ElAutocomplete
              id="title"
              v-model="title"
              :fetch-suggestions="autocompleteTitle"
              clearable
              class="inline-input"
              placeholder="The lord of the ring"
              @select="getMovie"
            >
              <template #default="{ item }">
                <div class="value">{{ item.title }} (id: {{ item.id }})</div>
              </template>
            </ElAutocomplete>
          </div>

          <div class="form__group">
            <label for="director">Director</label>
            <input
              id="director"
              v-model="director"
              name="director"
              type="text"
              placeholder="Peter Jackson"
            />
          </div>

          <div class="form__group">
            <label for="types">Types</label>
            <input
              id="types"
              v-model="types"
              name="types"
              type="text"
              placeholder="Fantasy"
            />
          </div>

          <div class="form__group">
            <label for="actor">Main actor</label>
            <input
              id="actor"
              v-model="actor"
              name="actor"
              type="text"
              placeholder="Gollum"
            />
          </div>

          <div class="form__group">
            <label for="duration">Duration (min)</label>
            <input
              id="duration"
              v-model="duration"
              name="duration"
              type="text"
              placeholder="162"
            />
          </div>

          <EditPoster
            :movie-poster="poster_link"
            :movie-image="null"
            :reset-version="resetVersion"
            @update-file="newFile"
          />
        </fieldset>
      </div>

      <div class="form__right">
        <fieldset>
          <legend>Status</legend>

          <div class="form__group btn-select__wrapper">
            <button
              :class="{ active: possessionState === 'own' }"
              class="btn-select"
              type="button"
              @click="possessionSelect('own')"
            >
              Owned
            </button>
            <button
              :class="{ active: possessionState === 'to_own' }"
              class="btn-select"
              type="button"
              @click="possessionSelect('to_own')"
            >
              To Own
            </button>
            <input
              id="own"
              v-model="possessionState"
              class="btn-select__input"
              name="possession_state"
              value="own"
              type="radio"
            />
            <input
              id="to_own"
              v-model="possessionState"
              class="btn-select__input"
              name="possession_state"
              value="to_own"
              type="radio"
            />
          </div>

          <div class="form__group__radio">
            <input
              id="seen"
              v-model="seen"
              :value="true"
              name="see"
              type="radio"
            />
            <label for="seen">Seen</label>
          </div>
          <div class="form__group__radio">
            <input
              id="to_see"
              v-model="seen"
              :value="false"
              name="see"
              type="radio"
            />
            <label for="to_see">To see</label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Evaluation</legend>
          <div class="form__group__radio">
            <input
              id="fantastic"
              v-model="rating"
              name="rating"
              value="fantastic"
              type="radio"
            />
            <label for="fantastic">Fantastic</label>
          </div>

          <div class="form__group__radio">
            <input
              id="rating-ok"
              v-model="rating"
              name="rating"
              value="empty"
              type="radio"
            />
            <label for="rating-ok">Ok</label>
          </div>

          <div class="form__group__radio">
            <input
              id="bad"
              v-model="rating"
              name="rating"
              value="bad"
              type="radio"
            />
            <label for="bad">Bad</label>
          </div>
        </fieldset>

        <div class="form__footer">
          <button
            :disable="loading"
            :class="{ loading: loading }"
            class="btn"
            type="submit"
          >
            Add movie
            <div v-if="loading" class="lds-dual-ring" />
          </button>
          <a class="form__cancel" @click.prevent="$router.back()">cancel</a>
        </div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { FetchError } from 'ofetch'
import EditPoster from '~/components/Movies/EditPoster.vue'
import { ElAutocomplete } from 'element-plus'
import { createMovie } from '~/api/movies'
import { useGetMoviesData } from '~/composables/useGetMoviesData'
import { useMoviesStore } from '~/stores/movies'
import { useNavigationStore } from '~/stores/navigation'
import 'element-plus/dist/index.css'

definePageMeta({ layout: 'form' })

const title = ref('')
const director = ref('')
const types = ref('')
const actor = ref('')
const duration = ref('')
const file = ref<File | null>(null)
const poster_link = ref<string | null>(null)
const resetVersion = ref(0)
const rating = ref('empty')
const seen = ref(false)
const possessionState = ref('empty')
const errors = ref<Record<string, string[]> | null>(null)
const loading = ref(false)
const moviesStore = useMoviesStore()
const navigationStore = useNavigationStore()
const { autocompleteTitle, getMovie } = useGetMoviesData({
  title,
  director,
  types,
  actor,
  duration,
  poster_link,
})

watch(title, (newData) => {
  if (!newData) resetVersion.value += 1
})

async function addMovie() {
  if (loading.value) return

  loading.value = true

  const formData = new FormData()
  formData.append('title', title.value)
  formData.append('director', director.value)
  formData.append('types', types.value)
  formData.append('actor', actor.value)
  formData.append('duration', duration.value)
  formData.append('rating', rating.value)
  formData.append('possession_state', possessionState.value)
  formData.append('seen', String(seen.value))
  if (poster_link.value) formData.append('poster_link', poster_link.value)
  if (file.value) formData.append('file', file.value)

  await createMovie(formData)
    .then(() => {
      moviesStore.resetMoviesList()
      const savedPage = navigationStore.savedPage
      const destination = savedPage ? savedPage.path : '/movies'
      navigateTo({ path: destination })
    })
    .catch((error: unknown) => {
      loading.value = false
      if (error instanceof FetchError) {
        const data = error.data as
          { errors?: Record<string, string[]> } | undefined
        if (data?.errors) {
          errors.value = data.errors
        }
        return
      }

      throw error
    })
}

function newFile(newFileValue: File | null) {
  file.value = newFileValue
}

function possessionSelect(value: 'own' | 'to_own') {
  possessionState.value = possessionState.value === value ? 'empty' : value
}
</script>
