<script setup>
import { computed, ref, watch } from 'vue'
import { heroCropUrl, imageUrl } from '../../lib/dota.js'

/** Decorative hero cutout that fills its box, or the portrait when there is no cutout. */
const props = defineProps({ hero: { type: Object, default: null } })
const sources = computed(() => [heroCropUrl(props.hero?.image), imageUrl(props.hero?.image)].filter(Boolean))
const failed = ref(0)
watch(sources, () => { failed.value = 0 })
</script>

<template>
  <img v-if="sources[failed]" :src="sources[failed]" alt="" class="h-full w-full object-cover object-top" @error="failed += 1" />
</template>
