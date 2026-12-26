<script setup>
import { computed } from 'vue'
import { Activity, Clock, Coins, Swords, Target, TrendingUp, Wheat } from '@lucide/vue'
import AnimatedNumber from '../ui/AnimatedNumber.vue'
import StatIcon from '../ui/StatIcon.vue'
import SectionTitle from './SectionTitle.vue'
import { formatDuration } from '../../lib/dota.js'
import { oneDecimal, upToTwoDecimals, whole } from '../../lib/profile.js'

const props = defineProps({
  averages: { type: Object, default: null },
  windowMatches: { type: Number, default: 0 },
})
const TILES = [
  { icon: Swords, label: 'K / D / A', keys: ['kills', 'deaths', 'assists'], format: oneDecimal },
  { icon: Target, label: 'KDA', keys: ['kda'], format: upToTwoDecimals },
  { icon: Coins, label: 'GPM', keys: ['goldPerMinute'], format: whole },
  { icon: TrendingUp, label: 'XPM', keys: ['xpPerMinute'], format: whole },
  { icon: Wheat, label: 'Last hits', keys: ['lastHits'], format: whole },
  { icon: Clock, label: 'Match length', keys: ['durationSeconds'], format: value => formatDuration(Math.round(value)) },
]
const tiles = computed(() => TILES
  .map(tile => ({ ...tile, values: tile.keys.map(key => props.averages?.[key]) }))
  .filter(tile => tile.values.every(value => value != null)))
</script>

<template>
  <section v-if="tiles.length" class="averages">
    <SectionTitle :icon="Activity" title="Averages" :note="`last ${windowMatches}`" />
    <div class="v-panel average-grid">
      <StatIcon v-for="tile in tiles" :key="tile.label" :icon="tile.icon" :label="tile.label" value="">
        <span class="average-value tabular-nums">
          <template v-for="(value, index) in tile.values" :key="index"><template v-if="index">/</template><AnimatedNumber :value="value" :format="tile.format" /></template>
        </span>
      </StatIcon>
    </div>
  </section>
</template>

<style scoped>
.averages {
  container-type: inline-size;
}

.average-grid {
  --stat-accent: var(--accent-bright);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem .6rem;
  padding: 1rem;
}

.average-value {
  font-size: .95rem;
}

.average-grid :deep(.muted) {
  color: #aab4b1;
  font-size: .7rem;
}

@media (min-width: 420px) {
  @container (min-width: 340px) {
    .average-grid {
      grid-template-columns: var(--average-columns, repeat(3, auto));
    }
  }
}
</style>
