<script setup>
import { ChevronRight } from '@lucide/vue'
import KdaScore from '../../profile/KdaScore.vue'
import MatchHeroIcon from './MatchHeroIcon.vue'
import { formatDuration, modeName, shortDate } from '../../../lib/dota.js'
import { FARM_STATS, resultOf, wholeOrDash } from '../../../lib/profile.js'

defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <ul class="picker-list">
    <li v-for="{ match, to, label } in items" :key="match.matchId">
      <RouterLink :to="to" class="picker-row" :class="resultOf(match.result).class" :aria-label="label">
        <MatchHeroIcon :match="match" />
        <span class="min-w-0">
          <span class="block truncate text-[.9rem] font-bold text-[#f1f1eb]"><span class="text-[var(--result)]">{{ resultOf(match.result).word }}</span><template v-if="match.startTime"> · {{ shortDate(match.startTime) }}</template></span>
          <span class="block truncate text-xs text-[#aab4b1]">{{ modeName(match.gameMode) }} · {{ formatDuration(match.durationSeconds) }}</span>
        </span>
        <span class="text-right sm:text-left">
          <KdaScore :match="match" class="text-[1.1rem] leading-tight sm:text-xl" />
          <span class="block text-xs text-[#aab4b1] tabular-nums sm:hidden">{{ wholeOrDash(match.goldPerMinute) }} GPM</span>
        </span>
        <span v-for="stat in FARM_STATS" :key="stat.key" class="hidden sm:block">
          <span class="block text-[.95rem] leading-tight font-bold text-[#f1f1eb] tabular-nums">{{ wholeOrDash(match[stat.key]) }}</span>
          <span class="block text-[.7rem] text-[#aab4b1]">{{ stat.label }}</span>
        </span>
        <ChevronRight :size="18" class="text-[var(--accent-bright)]" aria-hidden="true" />
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.picker-list {
  overflow: hidden;
  border: 2px solid rgba(255, 255, 255, .12);
  border-radius: .3rem 1.1rem;
  background: #0f0e15;
}

.picker-list li + li {
  border-top: 1px solid rgba(255, 255, 255, .09);
}

.picker-row {
  display: grid;
  grid-template-columns: 2.75rem minmax(0, 1fr) auto 18px;
  align-items: center;
  gap: .9rem;
  min-height: 4.25rem;
  padding: .5rem .7rem;
}

.picker-row:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: -3px;
}

.picker-row:active {
  background: var(--accent-soft);
}

@media (hover: hover) {
  .picker-row:hover {
    background: var(--accent-soft);
  }
}

@media (min-width: 640px) {
  .picker-row {
    grid-template-columns: 2.75rem minmax(0, 1.6fr) 7rem repeat(3, 4rem) 18px;
    padding: .5rem 1rem;
  }
}
</style>
