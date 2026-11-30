<template>
  <component :is="pictos[props.type]" :class="{ active: props.active }" />
</template>

<script setup>
import PictoOwn from '~/components/Movies/Pictos/PictoOwn'
import PictoBuy from '~/components/Movies/Pictos/PictoBuy'
import PictoToSee from '~/components/Movies/Pictos/PictoToSee'
import PictoSeen from '~/components/Movies/Pictos/PictoSeen'
import PictoFantastic from '~/components/Movies/Pictos/PictoFantastic'
import PictoBad from '~/components/Movies/Pictos/PictoBad'

const props = defineProps({
  type: {
    type: String,
    required: true,
  },
  active: {
    type: Boolean,
    default: true,
  },
})

const pictos = {
  own: PictoOwn,
  to_own: PictoBuy,
  'to-see': PictoToSee,
  seen: PictoSeen,
  fantastic: PictoFantastic,
  bad: PictoBad,
}
</script>

<style scoped lang="scss">
.picto {
  fill: $third-color;

  &__background {
    transition: fill 0.3s linear;
  }
}
</style>
