<script setup>
import { computed } from 'vue'
import { Clock, Crown, Flame, Swords, Target } from '@lucide/vue'
import HeroFrame from '../ui/HeroFrame.vue'
import SectionTitle from './SectionTitle.vue'
import { formatDuration } from '../../lib/dota.js'
import { countText, heroName, upToTwoDecimals } from '../../lib/profile.js'

const props = defineProps({ records: { type: Object, default: null } })
const TILES = [
  { key: 'longestWinStreak', icon: Flame, label: 'Win streak', format: countText },
  { key: 'mostKills', icon: Swords, label: 'Most kills', format: record => record.value },
  { key: 'bestKda', icon: Target, label: 'Best KDA', format: record => upToTwoDecimals(record.value) },
  { key: 'longestMatch', icon: Clock, label: 'Longest match', format: record => formatDuration(record.value) },
]
const tiles = computed(() => TILES
  .map(tile => ({ ...tile, record: props.records?.[tile.key] }))
  .filter(tile => tile.record?.value != null && tile.record.match)
  .map(tile => ({ ...tile, match: tile.record.match, value: tile.format(tile.record) })))
</script>

<template>
  <section v-if="tiles.length" class="records">
    <SectionTitle :icon="Crown" title="Records" />
    <ul class="record-grid">
      <li v-for="tile in tiles" :key="tile.key" class="min-w-0">
        <RouterLink :to="`/matches/${tile.match.matchId}`" class="record v-panel" :aria-label="`${tile.label}: ${tile.value}, with ${heroName(tile.match.hero)}. Open match.`">
          <HeroFrame :hero="tile.match.hero" class="record-frame" />
          <component :is="tile.icon" :size="18" class="gold" aria-hidden="true" />
          <p class="record-value display-font tabular-nums">{{ tile.value }}</p>
          <p class="record-label">{{ tile.label }}</p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.records {
  container-type: inline-size;
}

.record-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: .9rem .6rem;
}

@container (min-width: 700px) {
  .record-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.record {
  display: block;
  height: 100%;
  min-height: 7.2rem;
  padding: .75rem;
  isolation: isolate;
  border-radius: 1.1rem .3rem 1.1rem .3rem;
  transition: border-color .2s, transform .2s;
}

.record:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}

@media (hover: hover) {
  .record:hover {
    border-color: var(--accent-border);
  }
}

.record:active {
  border-color: var(--accent-bright);
  transform: scale(.98);
}

.record .record-frame {
  --back: polygon(38% .8rem, 100% .8rem, 100% 100%, 12% 100%);
  --art: polygon(0 0, 100% 0, 100% 100%, 0 100%);
  position: absolute;
  z-index: -1;
  top: -.8rem;
  right: 0;
  bottom: 0;
  width: 60%;
  height: auto;
  overflow: hidden;
}

.record-frame :deep(.hero-frame-back) {
  background: linear-gradient(110deg, color-mix(in srgb, var(--accent) 14%, #0f0e15), color-mix(in srgb, var(--accent) 46%, #0c0a12));
}

/* The art starts near the end of the label and fades there, so the text stays readable. */
.record-frame :deep(.hero-frame-art) {
  left: 14%;
}

.record-frame :deep(.hero-frame-art img) {
  -webkit-mask: linear-gradient(90deg, transparent 5%, #000 60%);
  mask: linear-gradient(90deg, transparent 5%, #000 60%);
}

.record-value {
  margin-top: .45rem;
  color: #fff;
  font-size: 1.75rem;
  line-height: 1;
  text-shadow: 0 0 6px #0c0a12, 0 2px 10px #0c0a12;
}

.record-label {
  max-width: 5.6rem;
  margin-top: .35rem;
  color: #f1e8f3;
  font-size: .78rem;
  font-weight: 700;
  line-height: 1.2;
  text-shadow: 0 0 4px #0c0a12, 0 1px 6px #0c0a12;
}
</style>
