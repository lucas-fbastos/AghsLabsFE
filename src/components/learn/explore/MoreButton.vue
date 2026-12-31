<script setup>
import { computed, nextTick, useTemplateRef, watch } from 'vue'
import { ChevronDown } from '@lucide/vue'

const props = defineProps({
  loading: { type: Boolean, required: true },
  /** How many wins the last page added, or null before any page. */
  added: { type: Number, default: null },
  /** Nothing is left to load. */
  ended: { type: Boolean, required: true },
  /** Whether choosing a pro would find more. */
  canPickPro: { type: Boolean, required: true },
})
defineEmits(['more'])

const news = computed(() => {
  if (props.loading) return 'Loading more wins…'
  if (props.added === null) return ''
  if (props.added) return `${props.added} ${props.added === 1 ? 'win' : 'wins'} added.`
  return props.ended ? '' : 'No matching wins in this stretch. Try again to look further back.'
})

// The button goes away at the end, which would drop keyboard users back to the top of the page.
const button = useTemplateRef('button')
const end = useTemplateRef('end')
watch(() => props.ended, async () => {
  const focused = button.value && document.activeElement === button.value
  await nextTick()
  if (focused) end.value?.focus({ preventScroll: true })
})
</script>

<template>
  <div class="text-center">
    <p class="text-sm muted" :class="added === 0 && !ended && !loading ? 'mb-3' : 'sr-only'" aria-live="polite">{{ news }}</p>
    <p v-if="ended" ref="end" tabindex="-1" class="py-2 text-sm outline-none muted">That’s every win we have.<template v-if="canPickPro"> Pick a pro to look further back.</template></p>
    <button v-else ref="button" type="button" class="ghost-button min-h-12 w-full justify-center" :aria-disabled="loading" @click="$emit('more')">
      <span class="text-sm font-bold">Get more matches</span>
      <span v-if="loading" class="size-4 animate-spin rounded-full border-2 border-[var(--accent)]/20 border-t-[var(--accent)]" aria-hidden="true"></span>
      <ChevronDown v-else :size="16" aria-hidden="true" />
    </button>
  </div>
</template>
