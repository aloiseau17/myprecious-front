<template>
  <div class="form__group poster__wrapper">
    <label class="poster__label">Poster</label>

    <div class="poster" @click="addFile">
      <input
        id="file"
        ref="posterFile"
        name="file"
        class="poster__file"
        type="file"
        @change="processFile($event)"
      />
      <transition mode="out-in">
        <img key="image_default" :src="previewSrc" class="poster__preview" />
      </transition>
      <!-- Edit icon -->
      <img src="/images/edit.svg" class="poster__edit" />
    </div>
    <p class="poster__remove" @click="removePoster">Remove poster</p>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'

const props = defineProps({
  moviePoster: {
    type: String,
    default: null,
  },
  movieImage: {
    type: String,
    default: null,
  },
  resetVersion: {
    type: Number,
    default: 0,
  },
})
const emit = defineEmits(['update-file'])

const config = useRuntimeConfig()
const posterFile = ref(null)
const file = ref(null)
const filePreview = ref(null)
const hasImage = ref(Boolean(props.movieImage))

const image = computed(() =>
  props.movieImage
    ? config.public.posterStorageUrl + props.movieImage
    : '/images/poster_default.png'
)
const previewSrc = computed(() => {
  if (!hasImage.value) return '/images/poster_default.png'

  if (file.value && filePreview.value) return filePreview.value
  else if (props.moviePoster || (file.value && !filePreview.value))
    return props.moviePoster
  else if (props.movieImage) return image.value
  else return '/images/poster_default.png'
})

watch(
  () => props.resetVersion,
  () => resetFilePreview()
)

function addFile() {
  posterFile.value.click()
}

function processFile(event) {
  file.value = event.target.files[0]
  emit('update-file', file.value)
  loadFilePreview()
}

async function loadFilePreview() {
  if (!file.value) return null

  const reader = new FileReader()
  reader.onload = (event) => {
    filePreview.value = event.target.result
    hasImage.value = true
  }

  reader.readAsDataURL(file.value)
}

function removePoster() {
  file.value = null
  hasImage.value = false
  emit('update-file', null)
}

function resetFilePreview() {
  hasImage.value = true
  filePreview.value = null
  emit('update-file', null)
}
</script>

<style scope lang="scss">
.poster {
  position: relative;
  display: inline-block;
  cursor: pointer;

  &__wrapper {
    display: flex;
    flex-wrap: wrap;
  }

  &__label {
    width: 100%;
  }

  &__edit {
    position: absolute;
    top: 0;
    right: 0;
    width: 40px;
    height: 40px;
  }

  &__file {
    position: absolute;
    visibility: hidden;
  }

  &__preview {
    display: block;
    width: 150px;
    height: auto;
  }

  &__remove {
    display: inline-block;
    flex: 1;
    align-self: flex-end;
    margin: 0;
    padding-left: 10px;
    cursor: pointer;
  }
}
</style>
