<script setup>
import { motion } from 'motion-v'
import HeroFrame from '../../ui/HeroFrame.vue'
import StreakBadge from '../StreakBadge.vue'
import { heroName, percent } from '../../../lib/profile.js'

defineProps({
  heroes: { type: Array, required: true },
  byGames: { type: Boolean, default: false },
})
</script>

<template>
  <ul class="v-panel py-1.5 pr-3.5 pl-2.5">
    <li v-for="entry in heroes" :key="entry.hero.id" class="hero-bar">
      <HeroFrame :hero="entry.hero" />
      <div class="min-w-0">
        <p class="flex items-center gap-1.5 text-sm font-bold">
          <span class="truncate">{{ heroName(entry.hero) }}</span>
          <StreakBadge :streak="entry.currentStreak" />
          <span class="ml-auto shrink-0 text-xs font-normal muted tabular-nums">
            <template v-if="byGames">{{ percent(entry.winRate) }}<span class="sr-only"> win rate</span></template>
            <template v-else>{{ entry.wins }}–{{ entry.losses }}</template>
          </span>
        </p>
        <div class="hero-bar-track" aria-hidden="true">
          <motion.span
            class="hero-bar-fill"
            :initial="{ scaleX: 0 }"
            :while-in-view="{ scaleX: entry.winRate }"
            :in-view-options="{ once: true }"
            :transition="{ duration: 0.7, ease: 'easeOut' }"
          />
        </div>
      </div>
      <p v-if="byGames" class="text-right leading-none tabular-nums">
        <b class="block text-lg leading-none">{{ entry.games }}</b>
        <span class="text-[.7rem] text-[#c5cec8]">{{ entry.games === 1 ? 'game' : 'games' }}</span>
      </p>
      <p v-else class="text-right font-bold tabular-nums">{{ percent(entry.winRate) }}<span class="sr-only"> win rate</span></p>
    </li>
  </ul>
</template>

<style scoped>
.hero-bar {
  --frame-base: 2.9rem;
  display: grid;
  grid-template-columns: 3.6rem minmax(0, 1fr) 3rem;
  align-items: center;
  gap: .7rem;
  min-height: 3.6rem;
}

.hero-bar-track {
  height: 7px;
  margin-top: .35rem;
  overflow: hidden;
  border-radius: 2px;
  background: rgba(255, 255, 255, .08);
}

.hero-bar-fill {
  display: block;
  height: 100%;
  background: var(--accent);
  transform-origin: left;
}
</style>
