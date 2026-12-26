<script setup>
// One run of matches. MatchList uses two: the first few, and the rest behind "Show more".
import { motion } from 'motion-v'
import MatchCard from './MatchCard.vue'
import MatchRow from './MatchRow.vue'
import ResultMark from './ResultMark.vue'
import { PANEL_REVEAL, SETTLED, revealTransition } from '../../lib/motion.js'
import { resultOf } from '../../lib/profile.js'

const props = defineProps({
  matches: { type: Array, required: true },
  /** `cards`, `panel` or `rail`. */
  layout: { type: String, required: true },
  /** Position of the first match in the whole list. */
  offset: { type: Number, default: 0 },
  /** Position of the match someone jumped to. */
  target: { type: Number, default: null },
  /** Whether the rail stops at this group's last match. */
  last: { type: Boolean, default: true },
})
const STEP = { cards: 0.07, panel: 0.05, rail: 0.05 }
const START = { cards: 0, panel: 0.25, rail: 0.3 }
// Restarts every five, so a match far down the list does not wait for the ones above it.
const delay = index => (props.offset ? 0 : START[props.layout]) + (index % 5) * STEP[props.layout]
const hidden = props.layout === 'cards' ? PANEL_REVEAL : { opacity: 0, x: 28 }
const transition = index => props.layout === 'cards'
  ? revealTransition(delay(index))
  : { ...revealTransition(delay(index)), duration: 0.45 }
</script>

<template>
  <ol :class="`match-group match-group-${layout}`" :start="offset + 1">
    <motion.li
      v-for="(match, index) in matches"
      :key="match.matchId"
      :data-match="offset + index"
      class="match-item"
      :class="[
        resultOf(match.result).class,
        {
          'match-item-first': offset + index === 0,
          'match-item-last': last && index === matches.length - 1,
          'match-item-target': target === offset + index,
        },
      ]"
      :style="{ '--delay': `${delay(index)}s` }"
      :initial="hidden"
      :while-in-view="SETTLED"
      :in-view-options="{ once: true }"
      :transition="transition(index)"
    >
      <MatchCard v-if="layout === 'cards'" :match="match" :featured="offset + index === 0" />
      <MatchRow v-else-if="layout === 'panel'" :match="match" show-farm />
      <template v-else>
        <ResultMark :result="match.result" class="relative" />
        <MatchRow :match="match" :show-mark="false" class="match-rail-row v-panel" />
      </template>
    </motion.li>
  </ol>
</template>

<style scoped>
.match-item {
  position: relative;
  min-width: 0;
}

.match-group-cards {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.75rem .9rem;
}

@media (min-width: 640px) {
  .match-group-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .match-group-cards .match-item-first {
    grid-column: 1 / -1;
  }
}

.match-group-panel .match-item:not(.match-item-first)::before {
  content: '';
  position: absolute;
  top: 0;
  right: .8rem;
  left: .8rem;
  height: 1px;
  background: rgba(255, 255, 255, .09);
}

.match-group-rail {
  --rail-gap: .6rem;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--rail-gap);
}

.match-group-rail .match-item {
  --row-art: 4.2rem;
  --row-art-height: 3.6rem;
  --row-gap: .6rem;
  --row-end: .65rem;
  --row-focus-offset: 3px;
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr);
  align-items: center;
  gap: .5rem;
}

/* Each match draws its own piece of the rail, so it also joins up across the two groups. */
.match-group-rail .match-item::before {
  content: '';
  position: absolute;
  top: calc(var(--rail-gap) * -1);
  bottom: 0;
  left: 10px;
  width: 2px;
  background: rgba(255, 255, 255, .14);
}

.match-group-rail .match-item-first::before {
  top: 50%;
}

.match-group-rail .match-item-last::before {
  bottom: 50%;
}

.match-item-target :deep(.match-card),
.match-item-target .match-rail-row {
  border-color: var(--accent-bright);
}

@media (prefers-reduced-motion: no-preference) {
  .match-item-target :deep(.match-card),
  .match-item-target .match-rail-row {
    animation: target-glow 1.4s ease-out;
  }
}

@keyframes target-glow {
  0%, 40% { box-shadow: 0 0 0 4px rgba(234, 115, 255, .35), 0 0 34px rgba(217, 70, 255, .55); }
  100% { box-shadow: 0 0 0 0 transparent; }
}
</style>
