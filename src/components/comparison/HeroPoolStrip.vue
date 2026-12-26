<script setup>
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { ChevronDown } from '@lucide/vue'
import CollapseBody from '../ui/CollapseBody.vue'
import HeroRing from './HeroRing.vue'

const props = defineProps({
  name: { type: String, required: true },
  side: { type: String, required: true },
  aggregates: { type: Array, default: () => [] },
})
const TOP = 5
const open = ref(false)
const sorted = computed(() => [...props.aggregates].sort((a, b) => (b.games || 0) - (a.games || 0) || (b.winRate || 0) - (a.winRate || 0)))
const top = computed(() => sorted.value.slice(0, TOP))
const rest = computed(() => sorted.value.slice(TOP))
</script>

<template>
  <section v-if="sorted.length" class="v-panel p-4 sm:p-5" :aria-label="`${name} hero pool`">
    <div class="flex min-h-11 items-center justify-between gap-3">
      <h3 class="truncate text-sm font-bold" :style="{ color: `var(--player-${side})` }">{{ name }}</h3>
      <button v-if="rest.length" type="button" class="inline-flex min-h-11 shrink-0 items-center gap-1 text-xs font-bold text-[#c5cec8] focus-visible:outline-2" :aria-expanded="open" @click="open = !open">
        {{ open ? 'Less' : `+${rest.length} more` }}
        <ChevronDown :size="14" class="transition-transform motion-reduce:transition-none" :class="open && 'rotate-180'" aria-hidden="true" />
      </button>
    </div>
    <ul class="mt-2 grid grid-cols-5 gap-2">
      <motion.li v-for="(hero, index) in top" :key="hero.heroId" class="min-w-0" :initial="{ opacity: 0, scale: 0.7 }" :while-in-view="{ opacity: 1, scale: 1 }" :in-view-options="{ once: true }" :transition="{ delay: index * 0.06 }">
        <HeroRing :hero="hero" />
      </motion.li>
    </ul>
    <CollapseBody :open="open">
      <ul class="grid grid-cols-5 gap-2 pt-4"><li v-for="hero in rest" :key="hero.heroId" class="min-w-0"><HeroRing :hero="hero" /></li></ul>
    </CollapseBody>
  </section>
</template>
