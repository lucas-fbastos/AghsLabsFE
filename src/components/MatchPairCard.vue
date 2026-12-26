<script setup>
import { computed, onBeforeUnmount, ref, useId } from 'vue'
import { ChevronDown, LockKeyhole, Sparkles } from '@lucide/vue'
import CollapseBody from './ui/CollapseBody.vue'
import PairSummary from './comparison/PairSummary.vue'

const props = defineProps({
  pair: { type: Object, required: true },
  expanded: { type: Boolean, default: false },
})
const emit = defineEmits(['toggle'])

const detailsId = `pair-details-${useId()}`
const canExpand = computed(() => Boolean(props.pair.deepComparisonAvailable))
const tier = computed(() => {
  const value = String(props.pair.compatibilityTier || 'WEAK').toLowerCase()
  return `${value[0].toUpperCase()}${value.slice(1)} match`
})

const refused = ref(false)
let refusedTimer
function handleCardClick(event) {
  if (event.target.closest('a, button')) return
  if (canExpand.value) { emit('toggle'); return }
  refused.value = true
  clearTimeout(refusedTimer)
  refusedTimer = setTimeout(() => { refused.value = false }, 1500)
}
onBeforeUnmount(() => clearTimeout(refusedTimer))
</script>

<template>
  <article class="v-panel comparison-pair" :class="[canExpand && 'comparison-pair-same', expanded && 'comparison-pair-open', refused && 'comparison-pair-shake']">
    <div class="p-3 sm:p-5" :class="canExpand && 'cursor-pointer'" @click="handleCardClick">
      <PairSummary :pair="pair" />
      <div class="mt-2 flex min-h-11 items-center justify-between gap-3">
        <span :class="canExpand ? 'optimal-pill' : 'comparison-tier'"><Sparkles v-if="canExpand" :size="12" aria-hidden="true" />{{ canExpand ? 'Same hero' : tier }}</span>
        <button
          v-if="canExpand"
          type="button"
          class="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[#9cc8ff] focus-visible:outline-2 focus-visible:outline-[#58a6ff]"
          :aria-expanded="expanded"
          :aria-controls="detailsId"
          @click="$emit('toggle')"
        >
          {{ expanded ? 'Close' : 'Compare' }}
          <ChevronDown :size="18" class="transition-transform duration-300 motion-reduce:transition-none" :class="expanded && 'rotate-180'" aria-hidden="true" />
        </button>
        <span v-else class="inline-flex items-center gap-1.5 text-xs transition-colors" :class="refused ? 'font-bold text-[#ea73ff]' : 'muted'"><LockKeyhole :size="13" aria-hidden="true" /> Different heroes</span>
      </div>
    </div>
    <div :id="detailsId">
      <CollapseBody :open="expanded && canExpand">
        <div class="border-t border-white/10 bg-black/25 p-3 sm:p-6"><slot name="details" /></div>
      </CollapseBody>
    </div>
  </article>
</template>
