<script setup>
import { computed, ref, watch } from 'vue'
import { heroCropUrl, imageUrl } from '../../lib/dota.js'

const props = defineProps({
  hero: { type: Object, default: null },
  scale: { type: Number, default: 1 },
  mirrored: { type: Boolean, default: false },
})

// Cutout first, then the regular portrait, then the hero's initial.
const sources = computed(() => {
  const path = props.hero?.image || props.hero?.icon
  return [
    { url: heroCropUrl(path), cutout: true },
    { url: imageUrl(path), cutout: false },
  ].filter(source => source.url)
})
const failed = ref(0)
watch(sources, () => { failed.value = 0 })
const source = computed(() => sources.value[failed.value])
</script>

<template>
  <div
    class="hero-frame"
    :class="[mirrored && 'hero-frame-mirrored', source?.cutout && 'hero-frame-cutout']"
    :style="{ '--frame-scale': scale }"
  >
    <div class="hero-frame-back" aria-hidden="true"></div>
    <div class="hero-frame-art">
      <img v-if="source" :src="source.url" :alt="hero?.localizedName || 'Hero'" loading="lazy" @error="failed += 1" />
      <span v-else class="display-font grid h-full place-items-center text-4xl text-white/60">{{ hero?.localizedName?.slice(0, 1) || '?' }}</span>
    </div>
  </div>
</template>
