<script setup>
import { computed, useTemplateRef } from 'vue'
import { RouterLink } from 'vue-router'
import { useInView } from 'motion-v'
import { ChevronRight, Clock, Coins, TrendingUp, Wheat } from '@lucide/vue'
import LikeButton from '../match/LikeButton.vue'
import HeroFrame from '../ui/HeroFrame.vue'
import StatIcon from '../ui/StatIcon.vue'
import KdaScore from './KdaScore.vue'
import ResultMark from './ResultMark.vue'
import StreakBadge from './StreakBadge.vue'
import { formatDuration, modeName, shortDate } from '../../lib/dota.js'
import { heroName, matchLabel, resultOf, whole } from '../../lib/profile.js'

const props = defineProps({
  match: { type: Object, required: true },
  featured: { type: Boolean, default: false },
  /** `{ text, label }` shows `text` and turns the card into a button that emits `select`. Without a label it still opens the match. */
  action: { type: Object, default: null },
})
defineEmits(['select'])
const seen = useInView(useTemplateRef('card'), { once: true })
const root = computed(() => props.action?.label
  ? { tag: 'button', attrs: { type: 'button', 'aria-label': props.action.label, 'aria-haspopup': 'dialog' } }
  : { tag: RouterLink, attrs: { to: `/matches/${props.match.matchId}`, 'aria-label': matchLabel(props.match) } })
const result = computed(() => resultOf(props.match.result))
const stats = computed(() => [
  { icon: Coins, label: 'GPM', value: props.match.goldPerMinute },
  { icon: TrendingUp, label: 'XPM', value: props.match.xpPerMinute },
  { icon: Wheat, label: 'Last hits', value: props.match.lastHits },
].filter(stat => stat.value != null))
</script>

<template>
  <div ref="card" class="relative h-full">
    <component
      :is="root.tag"
      v-bind="root.attrs"
      class="match-card v-panel"
      :class="[result.class, { 'match-card-featured': featured, 'match-card-unseen': !seen, 'match-card-action': action }]"
      @click="action?.label && $emit('select')"
    >
      <HeroFrame :hero="match.hero" class="match-card-frame" />
      <p class="flex items-center gap-1.5 text-[.8rem] font-bold text-[var(--result)]"><ResultMark :result="match.result" />{{ result.word }}</p>
      <div class="mt-2 flex max-w-[68%] flex-wrap items-center gap-x-2 gap-y-1">
        <h3 class="match-card-name display-font">{{ heroName(match.hero) }}</h3>
        <StreakBadge :streak="match.heroStreak" />
      </div>
      <KdaScore :match="match" class="match-card-score" />
      <p class="mt-1.5 flex max-w-[52%] flex-wrap gap-x-3 gap-y-1 text-xs text-[#c5cec8]">
        <span class="flex items-center gap-1 whitespace-nowrap tabular-nums"><Clock :size="13" aria-hidden="true" />{{ formatDuration(match.durationSeconds) }}</span>
        <span v-if="match.startTime" class="whitespace-nowrap">{{ shortDate(match.startTime) }}</span>
        <span class="whitespace-nowrap">{{ modeName(match.gameMode) }}</span>
      </p>
      <div v-if="featured && stats.length" class="match-card-stats">
        <StatIcon v-for="stat in stats" :key="stat.label" :icon="stat.icon" :label="stat.label" :value="whole(stat.value)" />
      </div>
      <span v-if="action" class="match-card-cta">{{ action.text }}<ChevronRight :size="16" aria-hidden="true" /></span>
    </component>
    <LikeButton :match-id="match.matchId" class="absolute top-1 right-1" />
  </div>
</template>

<style scoped>
.match-card {
  --rise: 1.5rem;
  --stat-accent: var(--accent-bright);
  /* The card's bottom corners inside its 2px border, for layers that reach them. */
  --inner-corners: 0 0 calc(1.1rem - 2px) calc(.3rem - 2px);
  display: block;
  height: 100%;
  min-height: 9.5rem;
  padding: .85rem .9rem;
  isolation: isolate;
  border-radius: 1.1rem .3rem 1.1rem .3rem;
  transition: border-color .2s, transform .2s;
}

/* A column, because a button would centre its content vertically. */
.match-card-action {
  display: flex;
  width: 100%;
  min-height: 10.75rem;
  flex-direction: column;
  padding-bottom: 2.6rem;
  text-align: left;
}

.match-card-cta {
  position: absolute;
  bottom: .75rem;
  left: .9rem;
  display: inline-flex;
  align-items: center;
  gap: .4rem;
  color: var(--accent-bright);
  font-size: .875rem;
  font-weight: 700;
  text-shadow: 0 1px 6px #0f0e15;
}

.match-card:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 3px;
}

@media (hover: hover) {
  .match-card:hover {
    border-color: color-mix(in srgb, var(--result) 60%, transparent);
  }
}

.match-card:active {
  border-color: var(--result);
  transform: scale(.985);
}

/* The art covers the right side with a slanted edge and rises above the card. */
.match-card .match-card-frame {
  --back: polygon(30% var(--rise), 100% var(--rise), 100% 100%, 8% 100%);
  --art: polygon(0 0, 100% 0, 100% 100%, 0 100%);
  position: absolute;
  z-index: -1;
  top: calc(var(--rise) * -1);
  right: 0;
  bottom: 0;
  width: 66%;
  height: auto;
  overflow: hidden;
  border-radius: var(--inner-corners);
}

.match-card-frame :deep(.hero-frame-back) {
  background:
    linear-gradient(180deg, transparent 40%, rgba(0, 0, 0, .5)),
    linear-gradient(110deg, color-mix(in srgb, var(--result) 22%, #0f0e15), color-mix(in srgb, var(--result) 58%, #0c0a12));
}

.match-card-frame :deep(.hero-frame-art) {
  left: 12%;
}

.match-card-frame :deep(.hero-frame-art img) {
  -webkit-mask: linear-gradient(90deg, transparent, #000 30%);
  mask: linear-gradient(90deg, transparent, #000 30%);
}

.match-card-name {
  color: #f4f1e7;
  font-size: 1.35rem;
  line-height: 1.15;
  text-shadow: 0 1px 8px #0f0e15;
}

.match-card-score {
  font-size: 1.5rem;
  line-height: 1.15;
}

.match-card-featured {
  --rise: 1.9rem;
  display: flex;
  min-height: 14.5rem;
  flex-direction: column;
}

.match-card-featured .match-card-frame {
  width: 78%;
}

.match-card-featured .match-card-name {
  font-size: 1.9rem;
}

.match-card-featured .match-card-score {
  font-size: 2.1rem;
}

.match-card-stats {
  display: flex;
  gap: 1.1rem;
  margin: auto -.9rem -.85rem;
  padding: 1.6rem .9rem .8rem;
  border-radius: var(--inner-corners);
  background: linear-gradient(transparent, rgba(12, 10, 18, .92) 45%);
}

.match-card-stats :deep(.muted) {
  color: #c5cec8;
  font-size: .7rem;
}

/* The dark band behind the stats continues below the action. */
@media (max-width: 639.98px) {
  .match-card-action .match-card-stats {
    margin-bottom: -2.6rem;
    padding-bottom: 2.6rem;
  }
}

@media (min-width: 640px) {
  .match-card-featured {
    min-height: 17rem;
    padding: 1.2rem 1.4rem;
  }

  .match-card-featured.match-card-action {
    padding-bottom: 3.2rem;
  }

  .match-card-featured .match-card-cta {
    bottom: 1.1rem;
    left: 1.4rem;
  }

  .match-card-featured .match-card-frame {
    width: 62%;
  }

  .match-card-featured .match-card-name {
    font-size: 2.6rem;
  }

  .match-card-featured .match-card-score {
    font-size: 2.8rem;
  }

  .match-card-stats {
    gap: 2rem;
    margin: auto -1.4rem -1.2rem;
    padding: 1.6rem 1.4rem 1.1rem;
    background: none;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .match-card-frame :deep(.hero-frame-art) {
    animation: art-in .6s calc(var(--delay, 0s) + .12s) cubic-bezier(.22, 1, .36, 1) backwards;
  }

  .match-card-unseen .match-card-frame :deep(.hero-frame-art) {
    animation-play-state: paused;
  }
}

@keyframes art-in {
  from { opacity: 0; translate: 40px 0; }
}
</style>
