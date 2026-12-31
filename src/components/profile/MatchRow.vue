<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronRight } from '@lucide/vue'
import LikeButton from '../match/LikeButton.vue'
import HeroFrame from '../ui/HeroFrame.vue'
import KdaScore from './KdaScore.vue'
import ResultMark from './ResultMark.vue'
import StreakBadge from './StreakBadge.vue'
import { formatDuration, modeName, shortDate } from '../../lib/dota.js'
import { heroName, matchLabel, resultOf, whole } from '../../lib/profile.js'

const props = defineProps({
  match: { type: Object, required: true },
  showMark: { type: Boolean, default: true },
  /** Adds GPM, XPM and last hits once the row's container is wide enough. */
  showFarm: { type: Boolean, default: false },
  /** With a `label`, the row becomes a button that emits `select` instead of a link to the match. */
  action: { type: Object, default: null },
})
defineEmits(['select'])
const root = computed(() => props.action?.label
  ? { tag: 'button', attrs: { type: 'button', 'aria-label': props.action.label, 'aria-haspopup': 'dialog' } }
  : { tag: RouterLink, attrs: { to: `/matches/${props.match.matchId}`, 'aria-label': matchLabel(props.match) } })
const farm = computed(() => [
  { label: 'GPM', value: props.match.goldPerMinute },
  { label: 'XPM', value: props.match.xpPerMinute },
  { label: 'Last hits', value: props.match.lastHits },
])
const details = computed(() => [shortDate(props.match.startTime), modeName(props.match.gameMode)].filter(Boolean).join(' · '))
</script>

<template>
  <div class="match-row-item">
    <component
      :is="root.tag"
      v-bind="root.attrs"
      class="match-row"
      :class="[resultOf(match.result).class, { 'match-row-farm': showFarm, 'match-row-action': action }]"
      @click="action?.label && $emit('select')"
    >
      <HeroFrame :hero="match.hero" />
      <div class="min-w-0">
        <div class="flex min-w-0 items-center gap-1.5">
          <ResultMark v-if="showMark" :result="match.result" />
          <h3 class="match-row-name truncate">{{ heroName(match.hero) }}</h3>
          <StreakBadge :streak="match.heroStreak" />
        </div>
        <p class="truncate text-xs text-[#aab4b1]">{{ details }}</p>
      </div>
      <template v-if="showFarm">
        <p v-for="stat in farm" :key="stat.label" class="match-row-stat">
          <template v-if="stat.value != null">
            <span class="block text-[.95rem] font-bold text-[#f1f1eb] tabular-nums">{{ whole(stat.value) }}</span>
            <span class="block text-[.7rem] text-[#aab4b1]">{{ stat.label }}</span>
          </template>
        </p>
      </template>
      <div class="text-right">
        <KdaScore :match="match" class="match-row-score" />
        <p class="text-xs text-[#aab4b1] tabular-nums">{{ formatDuration(match.durationSeconds) }}</p>
      </div>
      <ChevronRight v-if="action" :size="18" class="match-row-chevron" aria-hidden="true" />
    </component>
    <LikeButton :match-id="match.matchId" class="match-row-like" />
  </div>
</template>

<style scoped>
/* The heart gets its own column, because a button cannot be inside a link. */
.match-row-item {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
}

.match-row-like {
  margin-right: .25rem;
}

.match-row {
  --frame-accent: var(--result);
  position: relative;
  display: grid;
  border-radius: inherit;
  grid-template-columns: var(--row-art, 4.75rem) minmax(0, 1fr) auto;
  align-items: center;
  gap: var(--row-gap, .75rem);
  min-height: 4.75rem;
  padding: .35rem var(--row-end, .8rem) .35rem .5rem;
  transition: background-color .2s, border-color .2s;
}

.match-row-action {
  width: 100%;
  padding-right: 2.2rem;
  text-align: left;
}

.match-row-chevron {
  position: absolute;
  top: 50%;
  right: .6rem;
  color: var(--accent-bright);
  translate: 0 -50%;
}

.match-row .hero-frame {
  --frame-base: var(--row-art-height, 3.9rem);
}

.match-row:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: var(--row-focus-offset, -3px);
}

@media (hover: hover) {
  .match-row:hover {
    background-color: rgba(255, 255, 255, .04);
  }
}

.match-row:active {
  background-color: color-mix(in srgb, var(--result) 14%, transparent);
}

.match-row-name {
  color: #f1f1eb;
  font-size: .95rem;
  font-weight: 700;
  line-height: 1.3;
}

.match-row-score {
  font-size: 1.05rem;
}

.match-row-stat {
  display: none;
  line-height: 1.15;
}

@container (min-width: 700px) {
  .match-row-farm {
    --row-art-height: 4.6rem;
    grid-template-columns: 6rem minmax(0, 1.5fr) repeat(3, 4.6rem) 8rem;
    gap: 1rem;
    padding-right: 1.1rem;
  }

  .match-row-farm.match-row-action {
    padding-right: 2.4rem;
  }

  .match-row-farm .match-row-stat {
    display: block;
  }

  .match-row-farm .match-row-score {
    font-size: 1.25rem;
  }

  .match-row-farm .match-row-name {
    font-size: 1.05rem;
  }
}
</style>
