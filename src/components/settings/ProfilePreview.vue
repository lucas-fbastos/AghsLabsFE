<script setup>
import { computed, useTemplateRef } from 'vue'
import { useElementSize, useWindowSize } from '@vueuse/core'

/**
 * A profile design at the size it has on its own page, shrunk to fit the frame.
 * The designs react to the window's width, so it must be laid out for that width.
 */
defineProps({
  design: { type: Object, required: true },
  overview: { type: Object, required: true },
  lifetime: { type: Object, default: null },
})

// The content width of the profile page: `.site-container` with `max-w-7xl`.
const PAGE_MAX = 1280
const { width: windowWidth } = useWindowSize({ includeScrollbar: false })
const pageWidth = computed(() => Math.min(windowWidth.value - (windowWidth.value <= 640 ? 20 : 32), PAGE_MAX))

const { width: frameWidth } = useElementSize(useTemplateRef('frame'))
const scale = computed(() => frameWidth.value / pageWidth.value)
</script>

<template>
  <div ref="frame" class="preview" inert>
    <div v-if="scale > 0" class="preview-page" :style="{ width: `${pageWidth}px`, transform: `scale(${scale})` }">
      <component :is="design.component" :overview="overview" :lifetime="lifetime" />
    </div>
  </div>
</template>

<style scoped>
.preview {
  position: relative;
  height: 100%;
  overflow: hidden;
  -webkit-mask: linear-gradient(#000 80%, transparent);
  mask: linear-gradient(#000 80%, transparent);
}

/* Out of the flow, so its full size never stretches the card. */
.preview-page {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
}
</style>
