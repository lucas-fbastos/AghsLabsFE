<script setup>
import KdaScore from '../../profile/KdaScore.vue'
import ResultMark from '../../profile/ResultMark.vue'
import HeroIcon from '../../ui/HeroIcon.vue'
import { formatDuration, modeName, shortDate } from '../../../lib/dota.js'
import { resultOf, wholeOrDash } from '../../../lib/profile.js'

defineProps({ items: { type: Array, required: true } })
</script>

<template>
  <ul class="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
    <li v-for="{ match, to, label } in items" :key="match.matchId">
      <RouterLink :to="to" class="picker-card" :class="resultOf(match.result).class" :aria-label="label">
        <span class="flex items-center gap-1.5 text-[.8rem] font-bold text-[var(--result)]">
          <ResultMark :result="match.result" />{{ resultOf(match.result).word }}
          <HeroIcon :hero="match.hero" class="ml-auto size-7" />
        </span>
        <KdaScore :match="match" class="mt-1 text-[1.55rem] leading-tight" />
        <span class="text-[.8rem] text-[#aab4b1] tabular-nums"><b class="text-[#f1f1eb]">{{ wholeOrDash(match.goldPerMinute) }}</b> GPM</span>
        <span class="mt-auto pt-2 text-xs leading-snug text-[#aab4b1]">
          <span class="block"><template v-if="match.startTime">{{ shortDate(match.startTime) }} · </template>{{ formatDuration(match.durationSeconds) }}</span>
          <span class="block">{{ modeName(match.gameMode) }}</span>
        </span>
      </RouterLink>
    </li>
  </ul>
</template>

<style scoped>
.picker-card {
  display: flex;
  height: 100%;
  min-height: 9.6rem;
  flex-direction: column;
  padding: .7rem .75rem;
  border: 2px solid rgba(255, 255, 255, .12);
  border-top: 4px solid var(--result);
  border-radius: .2rem .2rem 1rem .3rem;
  background: linear-gradient(170deg, color-mix(in srgb, var(--result) 13%, #15131d), #0f0e15 60%);
  transition: border-color .2s;
}

.picker-card:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

.picker-card:active {
  border-color: var(--result);
}

@media (hover: hover) {
  .picker-card:hover {
    border-color: var(--result);
  }
}
</style>
