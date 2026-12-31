<script setup>
import { computed, ref, watch } from 'vue'
import { ArrowRight, ChevronRight, Coins, TrendingUp, Wheat } from '@lucide/vue'
import LikeButton from '../../match/LikeButton.vue'
import KdaScore from '../../profile/KdaScore.vue'
import PlayerAvatar from '../../profile/PlayerAvatar.vue'
import PlayerMeta from '../../profile/PlayerMeta.vue'
import FoilCard from '../../ui/FoilCard.vue'
import HeroArt from '../../ui/HeroArt.vue'
import StatIcon from '../../ui/StatIcon.vue'
import { displayName, formatDuration, shortDate } from '../../../lib/dota.js'
import { winKey } from '../../../lib/learn.js'
import { heroName, matchLabel, whole } from '../../../lib/profile.js'

const props = defineProps({
  wins: { type: Array, required: true },
  /** `{ text, label }` for a win that can be compared; without a label it only opens the match. */
  actionFor: { type: Function, required: true },
})
defineEmits(['select'])
const selected = ref(0)
watch(() => props.wins, () => { selected.value = 0 })

const win = computed(() => props.wins[selected.value] || props.wins[0])
const action = computed(() => props.actionFor(win.value))
const stats = computed(() => [
  { icon: Coins, label: 'GPM', value: win.value.match.goldPerMinute },
  { icon: TrendingUp, label: 'XPM', value: win.value.match.xpPerMinute },
  { icon: Wheat, label: 'Last hits', value: win.value.match.lastHits },
].filter(stat => stat.value != null))
</script>

<template>
  <div>
    <FoilCard>
      <div :key="winKey(win)" class="spotlight" aria-live="polite">
        <div class="spotlight-art" aria-hidden="true"><HeroArt :hero="win.match.hero" /></div>
        <div class="spotlight-body">
          <RouterLink :to="`/players/${win.player.accountId}`" class="spotlight-player">
            <PlayerAvatar :player="win.player" />
            <span class="min-w-0">
              <span class="block truncate text-lg font-bold text-white">{{ displayName(win.player) }}</span>
              <PlayerMeta :player="win.player" />
            </span>
          </RouterLink>
          <h3 class="display-font mt-5 text-4xl leading-tight text-white sm:text-5xl">{{ heroName(win.match.hero) }}</h3>
          <KdaScore :match="win.match" class="mt-1 text-3xl" />
          <p class="mt-1 text-sm text-[#d9ddd4]">
            <b class="text-[var(--win)]">Win</b> · {{ formatDuration(win.match.durationSeconds) }}<template v-if="win.match.startTime"> · {{ shortDate(win.match.startTime) }}</template>
          </p>
          <div v-if="stats.length" class="spotlight-stats">
            <StatIcon v-for="stat in stats" :key="stat.label" :icon="stat.icon" :label="stat.label" :value="whole(stat.value)" />
          </div>
          <div class="mt-5 flex flex-wrap items-center gap-2.5">
            <button v-if="action.label" type="button" class="primary-button" :aria-label="action.label" aria-haspopup="dialog" @click="$emit('select', win)">
              <span class="font-bold">{{ action.text }}</span><ChevronRight :size="18" aria-hidden="true" />
            </button>
            <RouterLink :to="`/matches/${win.match.matchId}`" :class="action.label ? 'ghost-button' : 'primary-button'" :aria-label="matchLabel(win.match)">
              <span class="font-bold">{{ action.label ? 'Study this match' : action.text }}</span><ArrowRight :size="18" aria-hidden="true" />
            </RouterLink>
            <LikeButton :match-id="win.match.matchId" />
          </div>
        </div>
      </div>
    </FoilCard>

    <div v-if="wins.length > 1" class="reel spotlight-strip" role="group" aria-label="Choose a win">
      <button
        v-for="(entry, position) in wins"
        :key="winKey(entry)"
        type="button"
        class="spotlight-pick"
        :aria-pressed="win === entry"
        :aria-label="`${displayName(entry.player)} as ${heroName(entry.match.hero)}`"
        @click="selected = position"
      >
        <PlayerAvatar :player="entry.player" />
        <span class="block w-full truncate text-xs font-semibold">{{ displayName(entry.player) }}</span>
        <span class="block w-full truncate text-[.7rem] text-[#aab4b1]">{{ heroName(entry.match.hero) }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.spotlight {
  display: grid;
}

.spotlight-art {
  height: 13rem;
  -webkit-mask: linear-gradient(#000 60%, transparent);
  mask: linear-gradient(#000 60%, transparent);
}

.spotlight-body {
  position: relative;
  min-width: 0;
  margin-top: -2rem;
  padding: 0 1.25rem 1.5rem;
}

.spotlight-player {
  --avatar-size: 3rem;
  display: flex;
  max-width: 100%;
  width: fit-content;
  align-items: center;
  gap: .85rem;
}

.spotlight-player:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 5px;
}

.spotlight-stats {
  --stat-accent: var(--accent-bright);
  display: flex;
  flex-wrap: wrap;
  gap: .75rem 1.5rem;
  margin-top: 1.1rem;
}

.spotlight-stats :deep(.muted) {
  color: #d9ddd4;
}

.spotlight-strip {
  display: flex;
  gap: .6rem;
  margin-top: .9rem;
  padding: .25rem .25rem .6rem;
  overflow-x: auto;
}

.spotlight-pick {
  --avatar-size: 2.75rem;
  display: flex;
  flex: 1 0 6.25rem;
  min-width: 0;
  flex-direction: column;
  align-items: center;
  gap: .3rem;
  padding: .75rem .5rem .6rem;
  border: 2px solid rgba(255, 255, 255, .12);
  border-radius: .3rem 1rem;
  background: #15131d;
  color: #edf0e9;
  text-align: center;
  transition: border-color .2s;
}

.spotlight-pick[aria-pressed='true'] {
  border-color: var(--accent-bright);
  background: #2a1233;
}

.spotlight-pick:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

@media (min-width: 640px) {
  .spotlight {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    align-items: center;
  }

  .spotlight-art {
    order: 1;
    height: 100%;
    min-height: 23rem;
    -webkit-mask: linear-gradient(90deg, transparent, #000 35%);
    mask: linear-gradient(90deg, transparent, #000 35%);
  }

  .spotlight-body {
    margin-top: 0;
    padding: 1.75rem 0 1.75rem 1.75rem;
  }
}

@media (prefers-reduced-motion: no-preference) {
  .spotlight-art {
    animation: spotlight-in .45s cubic-bezier(.22, 1, .36, 1);
  }
}

@keyframes spotlight-in {
  from { opacity: 0; translate: 30px 0; }
}
</style>
