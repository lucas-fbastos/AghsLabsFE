<script setup>
import { ChevronRight } from '@lucide/vue'
import KdaScore from '../../profile/KdaScore.vue'
import PlayerAvatar from '../../profile/PlayerAvatar.vue'
import ResultMark from '../../profile/ResultMark.vue'
import { displayName, formatDuration, shortDate } from '../../../lib/dota.js'
import { FARM_STATS, resultOf, whole, wholeOrDash } from '../../../lib/profile.js'

const props = defineProps({
  items: { type: Array, required: true },
  win: { type: Object, required: true },
})

/** Your value as a bar and the pro's as a mark on it. The scale leaves room to the right of the mark. */
function bars(match) {
  return FARM_STATS.flatMap(({ key, label }) => {
    const yours = match[key]
    const pro = props.win.match[key]
    if (yours == null || pro == null) return []
    const scale = Math.max(pro * 1.12, yours, 1)
    return { key, label, yours, fill: `${yours / scale * 100}%`, mark: `${pro / scale * 100}%` }
  })
}
</script>

<template>
  <div class="face-off">
    <div class="pro">
      <PlayerAvatar :player="win.player" />
      <div class="min-w-0 max-w-full">
        <p class="truncate text-sm font-bold text-[var(--player-right)]">{{ displayName(win.player) }}</p>
        <KdaScore :match="win.match" class="text-lg leading-tight sm:text-3xl" />
      </div>
      <dl class="pro-stats">
        <div v-for="stat in FARM_STATS" :key="stat.key">
          <dt class="text-[#c5cec8]">{{ stat.label }}</dt>
          <dd class="font-bold text-white tabular-nums">{{ wholeOrDash(win.match[stat.key]) }}</dd>
        </div>
      </dl>
    </div>

    <div class="min-w-0">
      <p class="mb-2.5 flex gap-4 text-xs text-[#c5cec8]" aria-hidden="true">
        <span class="flex items-center gap-1.5"><i class="h-2 w-4 rounded-xs bg-[var(--player-left)]"></i>You</span>
        <span class="flex min-w-0 items-center gap-1.5"><i class="h-4 w-[3px] shrink-0 bg-[var(--player-right)]"></i><span class="truncate">{{ displayName(win.player) }}</span></span>
      </p>
      <ul class="grid gap-2.5">
        <li v-for="{ match, to, label } in items" :key="match.matchId" class="min-w-0">
          <RouterLink :to="to" class="duel" :class="resultOf(match.result).class" :aria-label="label">
            <span class="duel-head">
              <ResultMark :result="match.result" />
              <span class="text-sm font-bold text-[var(--result)]">{{ resultOf(match.result).word }}</span>
              <KdaScore :match="match" class="text-[1.1rem]" />
              <span class="duel-date text-xs text-[#aab4b1]"><template v-if="match.startTime">{{ shortDate(match.startTime) }} · </template>{{ formatDuration(match.durationSeconds) }}</span>
            </span>
            <span class="duel-bars">
              <span v-for="bar in bars(match)" :key="bar.key" class="bar">
                <span class="text-[#aab4b1]">{{ bar.label }}</span>
                <span class="track"><span class="fill" :style="{ width: bar.fill }"></span><span class="mark" :style="{ left: bar.mark }"></span></span>
                <span class="text-right font-bold text-white tabular-nums">{{ whole(bar.yours) }}</span>
              </span>
            </span>
            <ChevronRight :size="18" class="duel-chevron" aria-hidden="true" />
          </RouterLink>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.face-off {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: .75rem;
}

/* Stays in view, so the numbers to beat are always next to yours. */
.pro {
  --avatar-size: 2.5rem;
  position: sticky;
  z-index: 2;
  top: 0;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: .1rem .75rem;
  padding: .65rem .8rem;
  border: 2px solid color-mix(in srgb, var(--player-right) 60%, #15121a);
  border-radius: .3rem 1.1rem;
  background: linear-gradient(120deg, #3d2a1a, #15121a 70%);
}

.pro-stats {
  display: flex;
  grid-column: 1 / -1;
  gap: 1.2rem;
  margin-top: .3rem;
  font-size: .75rem;
}

.pro-stats > div {
  display: flex;
  align-items: baseline;
  gap: .3rem;
}

.pro-stats dd {
  font-size: .85rem;
}

.duel {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 18px;
  align-items: center;
  gap: .45rem .7rem;
  padding: .7rem .8rem;
  border: 2px solid rgba(255, 255, 255, .12);
  border-radius: .3rem 1.1rem;
  background: #0f0e15;
  transition: border-color .2s;
}

.duel:focus-visible {
  outline: 2px solid var(--accent-bright);
  outline-offset: 2px;
}

.duel:active {
  border-color: var(--accent-bright);
}

@media (hover: hover) {
  .duel:hover {
    border-color: var(--accent-border);
  }
}

.duel-head {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: .5rem;
}

.duel-date {
  margin-left: auto;
}

.duel-bars {
  display: grid;
  grid-row: 2;
  gap: .3rem;
  font-size: .75rem;
}

.duel-chevron {
  grid-row: 1 / 3;
  grid-column: 2;
  color: var(--accent-bright);
}

.bar {
  display: grid;
  grid-template-columns: 3.9rem minmax(0, 1fr) 2.4rem;
  align-items: center;
  gap: .5rem;
}

.track {
  position: relative;
  height: 8px;
  border-radius: 2px;
  background: rgba(255, 255, 255, .1);
}

.fill {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 2px;
  background: var(--player-left);
}

.mark {
  position: absolute;
  top: -4px;
  bottom: -4px;
  width: 3px;
  margin-left: -1px;
  background: var(--player-right);
  box-shadow: 0 0 0 2px #0f0e15;
}

@media (min-width: 640px) {
  .face-off {
    grid-template-columns: 15rem minmax(0, 1fr);
    align-items: start;
    gap: 1.1rem;
  }

  .pro {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    padding: 1.1rem 1rem;
    text-align: center;
  }

  .pro-stats {
    display: grid;
    width: 100%;
    gap: .4rem;
    margin-top: .6rem;
    font-size: .85rem;
  }

  .pro-stats > div {
    justify-content: space-between;
  }

  .pro-stats dd {
    font-size: 1rem;
  }

  .duel {
    grid-template-columns: 10.5rem minmax(0, 1fr) 18px;
  }

  .duel-head {
    flex-wrap: wrap;
  }

  .duel-date {
    width: 100%;
    margin: 0;
  }

  .duel-bars {
    grid-row: 1;
    grid-column: 2;
  }

  .duel-chevron {
    grid-row: 1;
    grid-column: 3;
  }
}
</style>
