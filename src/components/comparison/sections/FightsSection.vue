<script setup>
import { computed, ref } from 'vue'
import { compact } from '../../../lib/dota.js'
import { FIGHT_METRICS, clock, comparableRows, signed } from '../../../lib/comparison.js'
import VersusBar from '../../ui/VersusBar.vue'

const props = defineProps({ comparison: { type: Object, required: true }, leftName: String, rightName: String })
const fights = computed(() => props.comparison.teamfightComparison)
const rows = computed(() => comparableRows(FIGHT_METRICS, fights.value.left, fights.value.right))
const timelines = computed(() => {
  const all = [...(fights.value.leftTimeline || []), ...(fights.value.rightTimeline || [])]
  const max = Math.max(1, ...all.map(fight => fight.damage || 0))
  return ['left', 'right'].map(side => ({
    side,
    name: side === 'left' ? props.leftName : props.rightName,
    fights: (fights.value[`${side}Timeline`] || []).map((fight, index) => ({ ...fight, id: `${side}-${index}`, size: 10 + ((fight.damage || 0) / max) * 20 })),
  })).filter(timeline => timeline.fights.length)
})
const selectedId = ref('')
const selectedIn = timeline => timeline.fights.find(fight => fight.id === selectedId.value)
</script>

<template>
  <div>
    <div class="grid gap-3.5"><VersusBar v-for="row in rows" :key="row.key" :row="row" /></div>
    <div v-for="timeline in timelines" :key="timeline.side" class="mt-4">
      <ul class="reel flex overflow-x-auto" :aria-label="`${timeline.name} teamfights`">
        <li v-for="fight in timeline.fights" :key="fight.id" class="shrink-0">
          <button type="button" class="grid h-15 w-12 grid-rows-[1fr_auto] place-items-center rounded-lg pb-1 focus-visible:outline-2" :class="selectedId === fight.id && 'bg-white/10'" :aria-pressed="selectedId === fight.id" :aria-label="`Fight at ${clock(fight.startSeconds)}`" @click="selectedId = selectedId === fight.id ? '' : fight.id">
            <span class="rounded-full" :style="{ width: `${fight.size}px`, height: `${fight.size}px`, background: fight.deaths ? 'transparent' : `var(--player-${timeline.side})`, border: `2px solid var(--player-${timeline.side})` }"></span>
            <span class="text-[.65rem] muted">{{ clock(fight.startSeconds) }}</span>
          </button>
        </li>
      </ul>
      <p v-if="selectedIn(timeline)" class="mt-1 text-xs text-[#dfe5df]" aria-live="polite">
        {{ compact(selectedIn(timeline).damage) }} damage · {{ selectedIn(timeline).deaths ? 'died' : 'survived' }} · {{ signed(selectedIn(timeline).goldDelta) }} gold
      </p>
    </div>
    <p v-if="timelines.length" class="mt-2 text-[.68rem] muted">Bigger dot: more damage. Hollow: died.</p>
  </div>
</template>
