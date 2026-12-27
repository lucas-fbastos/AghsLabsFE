<script setup>
import { ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { motion } from 'motion-v'
import { ChevronDown, Coins, Crosshair, TrendingUp, Wheat } from '@lucide/vue'
import { compact, displayName } from '../../../lib/dota.js'
import { pair } from '../../../lib/match.js'
import { PANEL_REVEAL, SETTLED, revealTransition } from '../../../lib/motion.js'
import ItemSlots from '../../ItemSlots.vue'
import KdaScore from '../../profile/KdaScore.vue'
import CollapseBody from '../../ui/CollapseBody.vue'
import StatIcon from '../../ui/StatIcon.vue'
import BestBadges from './BestBadges.vue'
import BestStat from './BestStat.vue'
import PlayerLink from './PlayerLink.vue'
import TeamHead from './TeamHead.vue'

defineProps({ teams: { type: Array, required: true } })
const wide = useMediaQuery('(min-width: 640px)')
const open = ref(new Set())
function toggle(slot) {
  const next = new Set(open.value)
  if (!next.delete(slot)) next.add(slot)
  open.value = next
}
</script>

<template>
  <div class="card-board">
    <section v-for="team in teams" :key="team.side.label" class="min-w-0" :style="{ '--side': team.side.color }" :aria-label="team.title">
      <TeamHead :team="team" class="mb-3" />
      <ul class="grid gap-2.5">
        <motion.li
          v-for="(player, index) in team.players"
          :key="player.playerSlot"
          class="player-card v-panel"
          :initial="PANEL_REVEAL"
          :while-in-view="SETTLED"
          :in-view-options="{ once: true }"
          :transition="revealTransition(index * 0.05)"
        >
          <div class="player-card-top">
            <PlayerLink :player="player" class="player-card-link" />
            <button
              v-if="!wide"
              type="button"
              class="player-card-toggle"
              :aria-expanded="open.has(player.playerSlot)"
              :aria-label="`More stats for ${displayName(player)}`"
              @click="toggle(player.playerSlot)"
            >
              <ChevronDown :size="19" class="transition-transform duration-300 motion-reduce:transition-none" :class="open.has(player.playerSlot) && 'rotate-180'" aria-hidden="true" />
            </button>
          </div>
          <div class="player-card-stats">
            <BestStat :player="player" stat="kills" class="player-card-kda"><KdaScore :match="player" /></BestStat>
            <BestStat :player="player" stat="heroDamage"><Crosshair v-if="!player.marks.some(mark => mark.stat === 'heroDamage')" :size="13" class="player-card-icon" aria-hidden="true" /><span class="sr-only">Damage: </span>{{ compact(player.heroDamage) }}</BestStat>
            <BestStat :player="player" stat="netWorth"><Coins v-if="!player.marks.some(mark => mark.stat === 'netWorth')" :size="13" class="player-card-icon" aria-hidden="true" /><span class="sr-only">Net worth: </span>{{ compact(player.netWorth) }}</BestStat>
            <BestBadges :player="player" />
          </div>
          <div v-if="wide" class="player-card-more">
            <StatIcon :icon="Wheat" label="Last hits / denies" :value="pair(player.lastHits, player.denies)" />
            <StatIcon :icon="TrendingUp" label="GPM / XPM" :value="pair(player.goldPerMin, player.xpPerMin)" />
          </div>
          <CollapseBody v-else :open="open.has(player.playerSlot)">
            <div class="player-card-more">
              <StatIcon :icon="Wheat" label="Last hits / denies" :value="pair(player.lastHits, player.denies)" />
              <StatIcon :icon="TrendingUp" label="GPM / XPM" :value="pair(player.goldPerMin, player.xpPerMin)" />
            </div>
          </CollapseBody>
          <ItemSlots :items="player.items" class="player-card-items" />
        </motion.li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.card-board {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem 1.25rem;
}

.player-card {
  --stat-accent: var(--side);
  padding: .55rem .7rem .7rem;
  border-left-color: var(--side);
}

.player-card-top {
  display: flex;
  align-items: center;
}

.player-card-link {
  flex: 1;
}

.player-card-toggle {
  display: grid;
  width: 2.75rem;
  height: 2.75rem;
  flex: none;
  place-items: center;
  margin-right: -.4rem;
  border-radius: 50%;
  color: #c5cec8;
}

.player-card-toggle:active {
  background: var(--accent-soft);
}

.player-card-toggle:focus-visible {
  outline: 2px solid var(--accent-bright);
}

.player-card-stats {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: .4rem .9rem;
  margin: .45rem 0 .6rem;
  color: #edf0e9;
  font-size: .9rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.player-card-kda {
  font-size: 1.3rem;
  line-height: 1.25;
}

.player-card-icon {
  color: var(--side);
}

.player-card-more {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: .6rem;
  padding: .1rem 0 .7rem;
}

@media (min-width: 640px) {
  .player-card {
    --link-art: 6rem;
    --link-art-height: 4.6rem;
    --link-name: 1.1rem;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 15.5rem;
    align-items: center;
    gap: .6rem 1rem;
    padding: .7rem .9rem .8rem;
  }

  .player-card-items {
    grid-row: 1;
    grid-column: 2;
  }

  .player-card-stats {
    margin: 0;
  }

  .player-card-more {
    padding: 0;
  }
}

@media (min-width: 1024px) {
  .card-board {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
