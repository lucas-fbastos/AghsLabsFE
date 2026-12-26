<script setup>
import { Palette } from '@lucide/vue'

defineProps({
  name: { type: String, required: true },
  position: { type: Number, required: true },
  total: { type: Number, required: true },
})
defineEmits(['cycle'])
</script>

<template>
  <button
    type="button"
    class="variant-switcher fixed left-1/2 z-40 flex min-h-12 -translate-x-1/2 items-center gap-2.5 rounded-full border border-[var(--accent-border)] bg-[#0c0a12] px-5 whitespace-nowrap text-[#edf0e9] shadow-[0_10px_30px_#000] active:bg-[#2a1233] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-bright)]"
    :aria-label="`Design ${position} of ${total}: ${name}. Switch to the next design`"
    @click="$emit('cycle')"
  >
    <Palette :size="17" class="text-[var(--accent-bright)]" aria-hidden="true" />
    <span class="text-[.82rem] font-bold">{{ name }}</span>
    <span class="text-xs text-[#aab4b1] tabular-nums">{{ position }}/{{ total }}</span>
  </button>
</template>

<style scoped>
.variant-switcher {
  bottom: max(1rem, env(safe-area-inset-bottom));
}
</style>
