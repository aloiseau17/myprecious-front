<template>
  <div>
    <div class="content__title">
      <h1>Update movie</h1>
    </div>

    <ul v-if="errors">
      <li v-for="(error, key) in errors" :key="key">{{ key }}: {{ error }}</li>
    </ul>

    <form class="form" @submit.prevent="updateMovie">
      <div class="form__column">
        <div>
          <EditPoster
            :movie-poster="poster_link"
            :movie-image="image"
            :reset-version="resetVersion"
            @update-file="newFile"
          />
        </div>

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
                :class="{
                  active: possessionState === 'to_own',
                }"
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
        </div>
      </div>

      <div class="form__footer">
        <div v-if="!loading">
          <input class="btn" type="submit" value="Update" />

          <nuxt-link :to="'/movies/' + movieId" class="form__cancel">
            cancel
          </nuxt-link>
        </div>
        <div v-else>loading</div>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import EditPoster from '~/components/Movies/EditPoster.vue'
import { getMovie as fetchMovie, updateMovie as saveMovie } from '~/api/movies'
import { ElAutocomplete } from 'element-plus'
import { useGetMoviesData } from '~/composables/useGetMoviesData'
import { useMoviesStore } from '~/stores/movies'
import type { Movie } from '~/types/movie'
import 'element-plus/dist/index.css'

definePageMeta({ layout: 'form' })

const route = useRoute()
const moviesStore = useMoviesStore()
const { data: movie, error: fetchError } = await useAsyncData<Movie>(
  () => `movie-edit-${route.params.id}`,
  () => fetchMovie(String(route.params.id))
)

if (fetchError.value) throw fetchError.value

const movieData = movie.value
if (!movieData) throw new Error('Movie response was empty')
const movieId = ref(movieData.id)
const title = ref(movieData.title)
const director = ref<string | null>(movieData.director?.name ?? null)
const types = ref(
  movieData.types.length > 0
    ? movieData.types.map((type) => type.name).join(';')
    : null
)
const image = ref(movieData.image)
const seen = ref(movieData.seen ? true : false)
const rating = ref(movieData.rating || 'empty')
const possessionState = ref(movieData.possession_state || 'empty')
const file = ref<File | null>(null)
const file_remove = ref<boolean | null>(null)
const poster_link = ref<string | null>(null)
const duration = ref(movieData.duration)
const actor = ref(movieData.actor)
const errors = ref<Record<string, string[]> | null>(null)
const loading = ref(false)
const resetVersion = ref(0)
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

async function updateMovie() {
  const formData = new FormData()
  formData.append('title', String(title.value))
  formData.append('director', String(director.value))
  formData.append('types', String(types.value))
  formData.append('actor', String(actor.value))
  formData.append('duration', String(duration.value))
  formData.append('rating', String(rating.value))
  formData.append('possession_state', String(possessionState.value))
  formData.append('seen', String(seen.value))
  if (file_remove.value)
    formData.append('file_remove', String(file_remove.value))
  if (poster_link.value) formData.append('poster_link', poster_link.value)
  if (file.value) formData.append('file', file.value)
  formData.append('_method', 'patch')

  await saveMovie(String(route.params.id), formData)
    .then(() => {
      moviesStore.resetMoviesList()
      navigateTo({
        path: `/movies/${route.params.id}`,
      })
    })
    .catch((error: unknown) => {
      loading.value = false
      throw error
    })
}

function newFile(newFileValue: File | null) {
  if (!newFileValue) {
    file_remove.value = true
  }

  file.value = newFileValue
}

function possessionSelect(value: 'own' | 'to_own') {
  possessionState.value = possessionState.value === value ? 'empty' : value
}
</script>

<style lang="scss">
.poster__wrapper {
  @include mq('laptop') {
    margin-right: 90px;
  }
}

.poster__preview {
  @include mq('laptop') {
    width: 200px;
  }
}

.poster__wrapper,
.poster__remove {
  @include mq('laptop') {
    display: block;
  }
}
</style>
