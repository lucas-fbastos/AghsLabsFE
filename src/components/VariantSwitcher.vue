<script setup>
import { Palette } from '@lucide/vue'

defineProps({
  name: { type: String, required: true },
  position: { type: Number, required: true },
  total: { type: Number, required: true },
  /** What the button changes. Set it when a page has more than one. */
  label: { type: String, default: '' },
})
defineEmits(['cycle'])
</script>

<template>
  <button
    type="button"
    class="flex min-h-12 items-center gap-2.5 rounded-full border border-[var(--accent-border)] bg-[#0c0a12] whitespace-nowrap text-[#edf0e9] shadow-[0_10px_30px_#000] active:bg-[#2a1233] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent-bright)]"
    :class="label ? 'px-3.5 sm:px-5' : 'variant-switcher fixed left-1/2 z-40 -translate-x-1/2 px-5'"
    :aria-label="`${label ? `${label} design` : 'Design'} ${position} of ${total}: ${name}. Switch to the next design`"
    @click="$emit('cycle')"
  >
    <Palette :size="17" class="text-[var(--accent-bright)]" aria-hidden="true" />
    <span class="text-[.82rem] font-bold">{{ label || name }}</span>
    <span v-if="label" class="hidden text-xs text-[#c5cec8] sm:inline">{{ name }}</span>
    <span class="text-xs text-[#aab4b1] tabular-nums">{{ position }}/{{ total }}</span>
  </button>
</template>

<style scoped>
.variant-switcher {
  bottom: max(1rem, env(safe-area-inset-bottom));
}
</style>
