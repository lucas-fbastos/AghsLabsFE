<script setup>
import { computed } from 'vue'
import { motion } from 'motion-v'
import { imageUrl } from '../../lib/dota.js'

const props = defineProps({ hero: { type: Object, required: true } })
const rate = computed(() => {
  const value = Number(props.hero.winRate) || 0
  return Math.min(1, Math.max(0, value <= 1 ? value : value / 100))
})
const color = computed(() => rate.value >= 0.5 ? '#70e2a1' : '#ff777d')
</script>

<template>
  <div class="text-center">
    <div class="relative mx-auto aspect-square w-full max-w-16">
      <img v-if="imageUrl(hero.heroImage)" :src="imageUrl(hero.heroImage)" alt="" class="absolute inset-[9%] size-[82%] rounded-full object-cover" loading="lazy" />
      <svg viewBox="0 0 40 40" class="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="20" cy="20" r="18" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="3" />
        <motion.circle v-if="rate > 0" cx="20" cy="20" r="18" fill="none" :stroke="color" stroke-width="3" :initial="{ pathLength: 0 }" :while-in-view="{ pathLength: rate }" :in-view-options="{ once: true }" :transition="{ duration: 0.8, ease: 'easeOut' }" />
      </svg>
    </div>
    <p class="hero-ring-name mt-1.5 truncate text-[.65rem] text-[#dfe5df]">{{ hero.heroName || 'Unknown' }}</p>
    <p class="text-xs font-bold" :style="{ color }">{{ Math.round(rate * 100) }}%<span class="sr-only"> win rate</span></p>
    <slot>
      <p class="text-[.65rem] muted">{{ hero.games ?? 0 }}<span class="sr-only"> games</span><span aria-hidden="true">×</span></p>
    </slot>
  </div>
</template>
