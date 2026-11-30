<template>
  <component :is="pictos[props.type]" :class="{ active: props.active }" />
</template>

<script setup lang="ts">
import PictoOwn from '~/components/Movies/Pictos/PictoOwn.vue'
import PictoBuy from '~/components/Movies/Pictos/PictoBuy.vue'
import PictoToSee from '~/components/Movies/Pictos/PictoToSee.vue'
import PictoSeen from '~/components/Movies/Pictos/PictoSeen.vue'
import PictoFantastic from '~/components/Movies/Pictos/PictoFantastic.vue'
import PictoBad from '~/components/Movies/Pictos/PictoBad.vue'

const props = withDefaults(
  defineProps<{
    type: 'own' | 'to_own' | 'to-see' | 'seen' | 'fantastic' | 'bad'
    active?: boolean
  }>(),
  { active: true }
)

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
