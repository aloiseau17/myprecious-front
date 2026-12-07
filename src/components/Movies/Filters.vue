<template>
  <div class="filters__wrapper">
    <button
      :class="{ open: open }"
      class="filters__button"
      @click="open = true"
    >
      <img
        class="filters__button__mobile"
        src="/images/filter.png"
        alt="filter us"
        width="180"
        height="60"
      />
      <img
        class="filters__button__laptop"
        src="/images/filter-laptop.png"
        alt="filter us"
        width="140"
        height="190"
      />
    </button>

    <div :class="{ open: open }" class="filters">
      <div class="back-btn__wrapper">
        <div class="back-btn" @click="open = false">
          <img src="/images/back.svg" alt="Back button" />
        </div>
      </div>

      <form class="filters__inner" @submit.prevent="filter">
        <fieldset :disabled="disabled">
          <legend>By rating</legend>

          <div class="form__group__radio">
            <input
              id="fantastic"
              v-model="filters.rating"
              name="rating"
              value="fantastic"
              type="radio"
            />
            <label for="fantastic">Fantastic</label>
          </div>

          <div class="form__group__radio">
            <input
              id="bad"
              v-model="filters.rating"
              name="rating"
              value="bad"
              type="radio"
            />
            <label for="bad">Bad</label>
          </div>

          <div class="form__group__radio">
            <input
              id="empty"
              name="rating"
              value="empty"
              type="radio"
              @change="filters.rating = null"
            />
            <label for="empty">All</label>
          </div>
        </fieldset>

        <fieldset :disabled="disabled">
          <legend>By type</legend>
          <input
            id="types"
            v-model="filters.types"
            name="types"
            type="text"
            placeholder="Fantasy"
          />
        </fieldset>

        <fieldset :disabled="disabled">
          <legend>By director</legend>
          <input
            id="director"
            v-model="filters.director"
            name="director"
            type="text"
            placeholder="Peter Jackson"
          />
        </fieldset>

        <fieldset :disabled="disabled">
          <legend>Movie begining with...</legend>
          <input
            id="firstLetter"
            v-model="filters.first_letter"
            name="firstLetter"
            type="text"
            placeholder="A"
          />
        </fieldset>

        <div class="form__footer">
          <input
            class="btn"
            type="submit"
            value="Filter"
            :disabled="disabled"
          />
          <a class="form__cancel" @click.prevent="open = false">cancel</a>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { useFiltersStore } from '~/stores/filters'
import { useNavigationStore } from '~/stores/navigation'

const emit = defineEmits<{
  'filter-movies': [filters: Record<string, string>]
}>()
defineProps<{ disabled?: boolean }>()
const filtersStore = useFiltersStore()
const navigationStore = useNavigationStore()
const route = useRoute()

const filters = reactive<Record<string, string | null>>({
  rating: null,
  types: null,
  director: null,
  first_letter: null,
})
const open = ref(false)

watch(open, (newValue) => {
  if (newValue) document.documentElement.style.overflowY = 'hidden'
  else document.documentElement.style.overflowY = 'auto'
})

const savedPage = navigationStore.savedPage
if (route.path === savedPage.path) {
  const filterValues = filtersStore.values
  filters.rating = filterValues.rating
  filters.types = filterValues.types
  filters.director = filterValues.director
  filters.first_letter = filterValues.first_letter
}

function filter() {
  const dataSent = Object.fromEntries(
    Object.entries(filters).filter(
      (entry): entry is [string, string] => entry[1] !== null && entry[1] !== ''
    )
  )

  filtersStore.saveValues(dataSent)
  emit('filter-movies', dataSent)
  open.value = false
}
</script>

<style scoped lang="scss">
.filters {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100vh;
  max-height: 100vh;
  padding: 60px 35px;
  overflow: auto;
  background-color: $third-color;

  transform: translateY(100vh);
  transition: transform 0.5s ease-out;

  @include mq('tablet') {
    padding: 20px 35px;
  }

  @include mq('laptop') {
    padding: 150px calc((100% - 500px) / 2);
  }

  &__wrapper {
    position: relative;
    z-index: 300;
  }

  &.open {
    transform: translateY(0);
  }

  &__button {
    @extend %reset-button;

    position: fixed;
    bottom: 0;
    left: 0;
    width: 100%;

    height: $filter-height;
    background-color: $light-base;
    border-top: 4px solid $third-color;

    @include mq('laptop', 'bottom') {
      transition: transform 0.5s ease-out;
    }

    @include mq('laptop') {
      right: 40px;
      bottom: 20px;
      left: auto;
      width: auto;
      height: auto;
      background: transparent;
      border: none;
      transform: rotate(-15deg);
    }

    &__mobile {
      @include mq('laptop') {
        display: none;
      }
    }

    &__laptop {
      display: none;
      width: 110px;

      @include mq('laptop') {
        display: block;
        cursor: pointer;
      }
    }

    &.open {
      @include mq('laptop', 'bottom') {
        transform: translateY(-100vh);
      }
    }
  }
}
</style>
