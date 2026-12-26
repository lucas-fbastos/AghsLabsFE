<script setup>
import { computed } from 'vue'
import { ExternalLink } from '@lucide/vue'
import HeroFrame from '../ui/HeroFrame.vue'
import { shortDate } from '../../lib/dota.js'

const props = defineProps({
  pair: { type: Object, required: true },
})
const sides = computed(() => ['left', 'right'].map(side => ({ side, match: props.pair[side] || {} })))
</script>

<template>
  <div class="grid grid-cols-2 gap-3">
    <div v-for="{ side, match } in sides" :key="side" class="flex min-w-0 flex-col gap-2 sm:items-center sm:gap-4" :class="side === 'left' ? 'sm:flex-row' : 'text-right sm:flex-row-reverse'" :style="{ '--frame-accent': `var(--player-${side})` }">
      <HeroFrame class="w-full sm:w-44 sm:shrink-0" :hero="{ localizedName: match.heroName, image: match.heroImage }" :mirrored="side === 'right'" />
      <div class="min-w-0 px-1">
        <p class="truncate text-sm font-bold text-[#f1f1eb]">{{ match.heroName || 'Unknown hero' }}</p>
        <p class="mt-0.5 text-lg font-bold tabular-nums">
          {{ match.kills ?? '—' }}/{{ match.deaths ?? '—' }}/{{ match.assists ?? '—' }}
          <span v-if="match.won != null" class="ml-1 text-xs font-black" :class="match.won ? 'win-text' : 'loss-text'">{{ match.won ? 'WIN' : 'LOSS' }}</span>
        </p>
        <RouterLink v-if="match.matchId != null" :to="`/matches/${match.matchId}`" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-11 items-center gap-1 text-xs text-[#8fc4ff]" :aria-label="`Open match ${match.matchId} in a new tab`">
          {{ shortDate(match.startTime) || 'Match' }} <ExternalLink :size="12" aria-hidden="true" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>
