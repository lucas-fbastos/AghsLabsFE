<script setup>
import { computed } from 'vue'
import { Calendar, Clock, Gauge, Hash, Swords, Trophy } from '@lucide/vue'
import { formatDuration, modeName, number, shortDate } from '../../lib/dota.js'

const props = defineProps({ match: { type: Object, required: true } })
const facts = computed(() => {
  const { match } = props
  const duration = formatDuration(match.duration)
  return [
    { icon: Clock, label: 'Duration', value: duration === '—' ? '' : duration },
    { icon: Swords, label: 'Mode', value: match.gameMode ? modeName(match.gameMode) : '' },
    { icon: Calendar, label: 'Date', value: shortDate(match.startTime) },
    { icon: Trophy, label: 'League', value: match.league?.name?.trim() },
    { icon: Gauge, label: 'Average MMR', value: match.averageMmr ? `${number(match.averageMmr)} MMR` : '' },
    { icon: Hash, label: 'Match ID', value: match.matchId },
  ].filter(fact => fact.value)
})
</script>

<template>
  <ul class="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-[#c5cec8] sm:text-sm">
    <li v-for="fact in facts" :key="fact.label" class="flex items-center gap-1.5 tabular-nums">
      <component :is="fact.icon" :size="14" class="shrink-0 text-[var(--accent-bright)]" aria-hidden="true" />
      <span class="sr-only">{{ fact.label }}: </span>{{ fact.value }}
    </li>
  </ul>
</template>
